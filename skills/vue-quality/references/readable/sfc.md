# Compare rendered SFCs

## Before

```vue
<script setup lang="ts">
defineProps<{ row: { cents: number, locked: boolean }, busy: boolean, t: (key: string) => string }>()
defineEmits<{ pay: [value: number] }>()
</script>
<template>
  <button class="pay" type="button" :disabled="busy || row.locked" @click="$emit('pay', row.cents)">{{ t('pay') }} <bdi>{{ row.cents }}</bdi></button>
</template>
<style scoped>
.pay{padding-inline:1rem;font-weight:600}
</style>
```

## After

```vue
<script setup lang="ts">
defineProps<{
  row: { cents: number, locked: boolean }
  busy: boolean
  t: (key: string) => string
}>()
defineEmits<{ pay: [value: number] }>()
</script>

<template>
  <button
    class="pay"
    type="button"
    :disabled="busy || row.locked"
    @click="$emit('pay', row.cents)"
  >{{ t('pay') }} <bdi>{{ row.cents }}</bdi></button>
</template>

<style scoped>
.pay {
  padding-inline: 1rem;
  font-weight: 600;
}
</style>
```

Vue 3.3+ typed tuples are present in both versions. Keeping the inline text together protects the separator. The translation call stays in render, so a locale change still reaches the button. Preserve the project's established localization format. A change to currency formatting, plural rules or message structure needs its own behavior decision.

Compare accessible name, exact text nodes in the configured compiler whitespace mode, direction isolation, focus order, type and one numeric payload at zero. Try a long RTL label on a narrow screen. A busy row must skip the locked read and remain disabled. Check computed styles under a consumer theme before reordering declarations or converting scoped selectors. A change to selector specificity, child root, inline Bidi isolation or click forwarding exceeds a formatting pass.

## Apply style conventions in the right template context

Follow local formatter and lint settings first. Prefer one public component per SFC, meaningful full words, a consistent base-component prefix where the project uses one, and parent-prefixed private children such as OrderListItem. Preserve names involved in auto-imports, recursive references, devtools and KeepAlive include lists.

In compiled SFCs use consistent PascalCase component tags and self-close components without content. In browser-parsed DOM templates use kebab-case and explicit closing tags for custom components. Keep native void elements such as input void. Quote attribute values, keep directive shorthand consistent and lay out long bindings one per line. Split a complex computed into named pure steps when that clarifies dependencies. Do not reorder a spread and an explicit binding to satisfy an aesthetic preference. Confirm the same resulting attribute when both supply it. [Vue style recommendations](https://vuejs.org/style-guide/rules-strongly-recommended.html)
