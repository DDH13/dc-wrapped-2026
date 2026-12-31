# Debater Wrapped slide flow

The numbers below follow the [local debater demo](http://127.0.0.1:5183/?demo=debater#slideshow). Live profiles can have fewer slides, so numbers shift when a slide is skipped. Preview links take a one-based playback position in `&slide=…`. Add `&still=1` to review the settled layout.

A lower percentile threshold in this guide means a supplied percentile strictly below 50. An absent percentile does not trigger the alternate.

| Demo position | Slide | Content and alternate paths |
| --- | --- | --- |
| 01 | Welcome | Greets the debater and shows their school, tournament count and round count. |
| 02 | Activity | Shows prelims, out-rounds, tournaments and circuit activity. |
| 03 | Time on the floor | Totals speaking time from recorded speeches. Skipped if there are no speeches. |
| 04 | Results | Shows the prelim win rate and wins by side when there are recorded prelim results. Below the 50th percentile for prelim win rate, the ballot shows win counts and removes the percentage and circuit comparison. |
| 05 | Debate themes | Shows the leading themes and their records. Skipped when there is no usable theme data. |
| 06 | Out-rounds | Shows the highest tournament finish. With no octofinal or later finish, **Your biggest win** takes its place if a recorded win has a positive team margin. It shows the widest margin and the available opponent, tournament and round details. |
| 07 | Speaker rank | Shows the circuit rank when one exists. For a ranked speaker below the 50th percentile for speaking average, **Your best speech** shows their best substantive speech and its gain over their season average when positive at display precision. This slot is skipped if they have no rank, or if the alternate has no substantive speech to show. |
| 08 | Speaker scores | Keeps the first-to-last comparison and the original tournament score chart, even when the average falls. Requires at least two tournament averages. |
| 09 | Your scoresheet | Shows Content, Style and Strategy when all three have averages. For any skill below the 50th percentile, the bar drops its circuit marker and the note shows a personal best when available. The strongest skill gets its own callout and its personal best is saved for the next slide. |
| 10 | Your edge | Highlights the strongest of the three skills whenever the scoresheet is available. Below the 50th percentile, the slide presents it as the debater's strongest skill and includes their personal best and tournament if available. |
| 11 | What wins your rounds | Compares skill scores in wins and losses. Skipped if either set lacks usable marks or the leading skill gains less than 0.05 points in wins. |
| 12 | Your best tournaments | Ranks up to three tournaments by speaker average. Skipped if there are no named tournaments with a finite average. |
| 13 | Your seat | Highlights the strongest speaking position when at least two positions have scored speeches. Hides the circuit comparison when that position is at least 0.05 points below the circuit average. |
| 14 | Growth | **Growth** highlights improvement in at least one skill between the first and last eligible tournaments. **Holding your ground** appears when all three skills are steady to one decimal place. **Your strongest showing** features the best tournament when no skill improves and at least one declines. **Your starting point** appears with one eligible tournament. Skipped when there are no eligible tournaments. |
| 15 | Your partner in crime | Shows the most frequent teammate by tournament count. Skipped when there are no named teammates with positive counts. |
| 16 | Across the floor | Shows the opponent or opponents tied for most debates. Up to three names are shown, with an additional count for any others. Each displayed rival gets a bar if their recorded wins and losses form a valid record. A zero-win record gives a 0%–100% bar when losses are recorded. If there are no usable results for a rival, the slide shows the encounter count. Skipped if no named opponent has a positive debate count. |
| 17 | Schools League | Shows points and tournament results when the league record has positive points. |
| 18 | Your card | Shows the collectible share card. The speaker average stays on the card even when it is below the circuit average. |
| 19 | That’s a wrap | Closes with the classroom scene and options to view the card, take the quiz or restart. |

The [debater mapper](src/DebaterMapper.js) sets slide order and eligibility. The [slide registry](src/slides/registry.js) maps slide types to components. This guide covers the debater story.
