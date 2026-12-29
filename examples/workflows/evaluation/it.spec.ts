// Copied into the disposable IT-Tools checkout. Run under its own Vite config.
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { mount, enableAutoUnmount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick, ref } from 'vue';
import { compileScript, parse } from 'vue/compiler-sfc';
import Input from './ui/c-input-text/c-input-text.vue';
import Label from './ui/c-label/c-label.vue';
import Original from './tools/text-statistics/text-statistics.vue';
import Words from './tools/text-statistics/WordPolicy.vue';
import Migrated from './tools/text-statistics/MigratedStats.vue';
import Adapter from './tools/text-statistics/FieldAdapter.vue';
import Roman from './tools/roman-numeral-converter/roman-numeral-converter.vue';
import CallerFix from './tools/roman-numeral-converter/CallerFix.vue';
import { convert } from './tools/list-converter/list-converter.models';
import { convert as readable } from './tools/list-converter/Readable';
import { convert as extracted } from './tools/list-converter/Extracted';

vi.mock('naive-ui', async () => ({
  ...await vi.importActual<typeof import('naive-ui')>('naive-ui'),
  useMessage: () => ({ success: () => {} }),
}));
enableAutoUnmount(afterEach);
beforeEach(() => setActivePinia(createPinia()));
const options = { lowerCase: false, trimItems: true, itemPrefix: '', itemSuffix: '',
  listPrefix: '', listSuffix: '', reverseList: false, sortList: null, removeDuplicates: true,
  separator: ',', keepLineBreaks: false };
const decorated = { ...options, itemPrefix: '[', itemSuffix: ']' };
const rows = ' a\na\n\nb';
const stats = (component: any) => mount(component);
const metrics = (wrapper: any) => wrapper.findAll('.n-statistic .n-statistic-value').map((item: any) => item.text());

it('everyday | word policy on pasted tabs with independent metrics', async () => {
  const original = stats(Original);
  const updated = stats(Words);
  for (const sample of ['\té\ta\n', ' é\tb\n']) {
    await updated.get('textarea').setValue(sample);
    expect(metrics(updated)).toEqual(['5', '2', '2', '6 Bytes']);
  }
  await updated.get('textarea').setValue('\té\t\tb\n');
  expect(metrics(updated)).toEqual(['6', '2', '2', '7 Bytes']);
  for (const [text, expected] of [['  ', '0'], ['  one\ttwo\n ', '2'], ['', '0']]) {
    for (const w of [original, updated]) await w.get('textarea').setValue(text);
    const before = metrics(original);
    const after = metrics(updated);
    expect(after.length).toBe(4);
    if (text === '  ') expect(before[1]).toBe('2');
    expect(after[1]).toBe(expected);
    expect([after[0], after[2], after[3]]).toEqual([before[0], before[2], before[3]]);
  }
});

async function copies(component: any) {
  const writes: string[] = [];
  const previous = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
    writeText: async (value: string) => { writes.push(String(value)); },
  } });
  try {
    const w = mount(component, { global: { stubs: {
      CButton: { template: '<button><slot/></button>' },
      NFormItem: true, NInputNumber: true,
    } } });
    await nextTick();
    expect(w.findAll('.result').map(item => item.text())).toEqual(['XLII', '42']);
    for (const button of w.findAll('button')) {
      await button.trigger('click');
      await flushPromises();
    }
    return writes;
  } finally {
    if (previous) Object.defineProperty(navigator, 'clipboard', previous);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
}
it('review | only reverse copy diverges from the display', async () => {
  expect(await copies(Roman)).toEqual(['XLII', '[object Object]']);
});
it('audit | caller-only change preserves the first copier and fixes the second', async () => {
  expect(await copies(CallerFix)).toEqual(['XLII', '42']);
});
it('cleanup | parent blur and autosize need the exposed surface', async () => {
  const w = mount({ components: { InputField: Input },
    template: '<InputField ref="child" multiline autosize />' }, { attachTo: document.body });
  const control = w.get('textarea').element;
  const child = w.vm.$refs.child as any;
  child.focus();
  expect(document.activeElement).toBe(control);
  child.blur();
  expect(document.activeElement).not.toBe(control);
  Object.defineProperty(control, 'scrollHeight', { value: 68 });
  await w.get('textarea').setValue('x');
  await nextTick();
  expect(child.inputWrapperRef.style.height).toBe('70px');
});
it('readable | local rename preserves punctuation and empty lines', () => {
  expect(convert(rows, decorated)).toBe('[a],[a],[b]');
  expect(readable(rows, decorated)).toBe(convert(rows, decorated));
});
it('refactor | pure decoration leaves order with the caller', () => {
  for (const reverseList of [true, false]) {
    const data = { ...decorated, reverseList };
    expect(extracted(rows, data)).toBe(convert(rows, data));
  }
  expect(extracted(rows, options)).toBe('a,a,b');
});
it('modern | the default project Vue compiler leaves the macro call in place', () => {
  const source = '<script setup>const field = defineModel("value")</script>';
  const result = compileScript(parse(source).descriptor, { id: 'modern' }).content;
  expect(result).toContain('defineModel(');
  expect(result).not.toContain('update:value');
});
it('test | one user edit followed by a silent external reset', async () => {
  const draft = ref('Draft');
  const w = mount({ components: { InputField: Input }, setup: () => ({ draft }),
    template: '<InputField v-model:value="draft" multiline />' });
  const el = w.get('textarea');
  await el.setValue('one\ntwo');
  expect(draft.value).toBe('one\ntwo');
  draft.value = '';
  await nextTick();
  expect(w.get('textarea').element).toBe(el.element);
  expect(el.element.value).toBe('');
  expect(w.getComponent(Input).emitted('update:value')).toEqual([['one\ntwo']]);
});
it('security | label remains literal and associated on update', async () => {
  const w = mount(Label, { props: { label: 'Name', labelFor: 'field' }, slots: { default: '<input id="field">' } });
  expect(w.get('label').text()).toBe('Name');
  await w.setProps({ label: '<b>Hi</b>' });
  expect(w.get('label').text()).toBe('<b>Hi</b>');
  expect(w.find('label b').exists()).toBe(false);
  expect(w.get('label').element.control).toBe(w.get('input').element);
});
it('migrate | original caller, migrated caller, legacy rollback and parent reset', async () => {
  const runs = [];
  for (const component of [Original, Migrated, Original]) {
    const w = stats(component);
    await w.get('textarea').setValue('a b');
    runs.push(metrics(w));
    expect(w.getComponent(Input).emitted('update:value')).toEqual([['a b']]);
    if (component === Migrated) {
      expect(w.getComponent(Adapter).emitted('update:modelValue')).toEqual([['a b']]);
    }
    w.unmount();
  }
  expect(runs[0][1]).toBe('2');
  expect(runs).toEqual([runs[0], runs[0], runs[0]]);
  const value = ref('retained');
  const useAdapter = ref(false);
  const parallel = mount({
    components: { Adapter, LegacyInput: Input },
    setup: () => ({ value, useAdapter, other: ref('unrelated') }),
    template: '<div><Adapter v-if="useAdapter" v-model="value" multiline />' +
      '<LegacyInput v-else v-model:value="value" multiline />' +
      '<LegacyInput v-model:value="other" multiline /></div>',
  });
  for (const stage of [false, true, false]) {
    const before = value.value;
    useAdapter.value = stage;
    await nextTick();
    const [active, sibling] = parallel.findAll('textarea');
    expect(active.element.value).toBe(before);
    await active.setValue(before + '\nnext');
    expect(value.value).toBe(before + '\nnext');
    expect(sibling.element.value).toBe('unrelated');
    expect(parallel.findAllComponents(Input)[1].emitted('update:value')).toBeUndefined();
  }
  const field = mount(Adapter, { props: { modelValue: 'a' } });
  await field.setProps({ modelValue: '' });
  expect(field.get('input').element.value).toBe('');
  expect(field.emitted('update:modelValue')).toBeUndefined();
});
it('teach | padding survives deduplication but identical lines collapse', () => {
  expect(convert('A\na', options)).toBe('A,a');
  expect(convert('A\na', { ...options, lowerCase: true })).toBe('a');
  expect(convert(' a\na', options)).toBe('a,a');
  expect(convert('a\na', options)).toBe('a');
});
