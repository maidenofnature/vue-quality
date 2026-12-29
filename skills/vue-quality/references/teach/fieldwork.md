# Teach a mechanism through a counterexample

## Lesson 1. Which row owns a draft?

Ask the learner to draw three columns for position, record ID and component instance. Start with A and B. Type a draft into A, then reverse the order. Have them predict the result twice, once with an index key and once with a record ID.

| Key | First instance after reversal | Original draft |
| --- | --- | --- |
| Position | Still at position zero, now displaying B | Appears under B |
| Stable record ID | Moves with A to the second position | Remains under A |

Explain that the input belongs to the component instance. The key controls which instance Vue can reuse. A computed sorted array changes order but does not choose identity. A stable key cannot retain a draft after that row is removed and unmounted. Ask the learner to design persistence across pagination and decide whether the draft belongs in the row, the page or a store.

## Lesson 2. Why does the view show the old city?

Compare `ref(props.city)` and `computed(() => props.city)`. Mount with Oslo, then send Rome from the parent. The first expression initializes independent state. The second keeps reading the current source. Ask which one supports an editor with Cancel. A draft can be appropriate, but the user needs a policy for conflicting refreshes. When editing a nested address, copying only the top level keeps a shared address object.

## Lesson 3. Can a spinner be wrong while results are right?

Draw A and B as timelines. Resolve A while B is pending. A guard around the result alone leaves an unconditional finally free to hide the spinner. Ask which writes belong to the active request. Verify rows, error and pending independently, then reverse the completion order.

## Feedback pattern

Name the correct part of the learner's reasoning. Identify the exact step where the prediction diverges. Demonstrate one change, then change the input or event order. End with a case where the original design is valid. For instance, a value that is deliberately initial-only does not need a watcher.

[Vue list rendering](https://vuejs.org/guide/essentials/list.html) · [Vue props](https://vuejs.org/guide/components/props.html)

## Coach the reasoning you can observe

Separate four observations in a feedback request. What did the code do? Which step did the learner explain unaided? Which decision needs practice? What remains unobserved? Code quality, a generated scaffold or a reviewer-written test cannot establish who understands the mechanism. A correct prediction with no explanation is a useful starting point. Ask the learner to trace the owner and next update before drawing a conclusion.

| Audience | Follow-up on the editable table | Success criterion |
| --- | --- | --- |
| Beginner | Label two records and two instances, insert a row before the draft and draw the result | Predict where the text goes for both key strategies and explain why. |
| Experienced developer | Change sorting to pagination and make drafts survive removal | Name the lifetime that changed, choose an owner and test a different record with the same position. |
| Lead | Give a fresh example involving a filtered grid and ask for an independent review | Distinguish evidence of loss from an assumption, preserve a valid exception and identify the test that settles it. |

For a reactive-input exercise ask for the installed compiler first. Compare the [3.3 release](https://blog.vuejs.org/posts/vue-3-3) and [3.5 release](https://blog.vuejs.org/posts/vue-3-5) when teaching destructuring. Supply a second parent value and ask for a prediction under each compiler. Success means explaining why a getter over the props object works across both and why passing a plain value into another function can still take a snapshot.

A private note can say “You correctly predicted the reordered row. Next, explain what happens when the component unmounts.” A team summary can say “Practise preserving drafts across filtering. Demonstrate the result with a different dataset.” Share the exercise and observable outcome. Keep individual assessment and personal details private.

## Check transfer without claiming comprehension

First ask what a dismissed warning will do when only an unrelated prop changes. Trace the precise watcher source and the visible priority. Then transfer to a different component, such as a filter that resets its page when the query changes. Would toggling a display-only setting reset the page? A watcher on the query alone should leave the page intact. A watcher that also observes that setting may reset it.

Record the prediction, the learner's reason and what changed after feedback. Credit a correct mechanism applied to a new case separately from a correct guess. If the answer is wrong, isolate one changed dependency and repeat. If no learner responded, mark transfer unobserved. Executing a demonstration verifies the predicted program output only.

## A correct prediction can hide an incorrect model

Ask what a dismissed warning will do when a parent changes an unrelated setting. A learner might correctly predict “stays hidden” because “watchers only run on mount.” Ask which reactive reads the watcher tracked, then change only the watched warning. Have the learner revise the explanation before showing the implementation.

Transfer without giving the answer first. In a different component a computed value reads a first name only while a greeting is visible. Ask which changes can invalidate the last evaluation while hidden, then what the first visible render reads. The condition remains tracked. A skipped branch is read again when the condition changes. Record the initial prediction, reason, hint, revised reason and unaided transfer separately. A scripted learner is useful for rehearsing feedback. Mark human learning unmeasured unless a learner responded.
