# Wrapped slide flow

The numbers below follow the [local debater demo](http://127.0.0.1:5183/?demo=debater#slideshow). Live profiles can have fewer slides, so numbers shift when a slide is skipped. Preview links take a one-based playback position in `&slide=…`. Add `&still=1` to review the settled layout.

A lower percentile threshold in this guide means a supplied percentile strictly below 50. An absent percentile does not trigger the alternate.

| Demo position | Slide | Content and alternate paths |
| --- | --- | --- |
| 01 | Welcome | Greets the debater and shows their school with the classroom scene. |
| 02 | Activity | Shows prelims, out-rounds, tournaments and circuit activity. |
| 03 | Time on the floor | Totals speaking time from recorded speeches. Skipped if there are no speeches. |
| 04 | Results | Shows the prelim win rate and wins by side when there are recorded prelim results. Below the 50th percentile for prelim win rate, the ballot shows win counts and removes the percentage and circuit comparison. |
| 05 | Debate themes | Shows the leading themes and their records. Skipped when there is no usable theme data. |
| 07 | Out-rounds | Shows the highest tournament finish. With no octofinal or later finish, **Your biggest win** takes its place if a recorded win has a positive team margin. It shows the widest margin and the available opponent, tournament and round details. |
| 09 | Speaker rank | Shows the circuit rank when one exists. For a ranked speaker below the 50th percentile for speaking average, **Your best speech** shows their best substantive speech and its gain over their season average when positive at display precision. This slot is skipped if they have no rank, or if the alternate has no substantive speech to show. |
| 11 | Speaker scores | Keeps the first-to-last comparison and the original tournament score chart, even when the average falls. Requires at least two tournament averages. |
| 13 | Your scoresheet | Shows Content, Style and Strategy when all three have averages. For any skill below the 50th percentile, the bar drops its circuit marker and the note shows a personal best when available. The strongest skill gets its own callout and its personal best is saved for the next slide. |
| 14 | Your edge | Highlights the strongest of the three skills whenever the scoresheet is available. Below the 50th percentile, the slide presents it as the debater's strongest skill and includes their personal best and tournament if available. |
| 16 | What wins your rounds | Compares skill scores in wins and losses. Skipped if either set lacks usable marks or the leading skill gains less than 0.05 points in wins. |
| 18 | Your best tournaments | Ranks up to three tournaments by speaker average. Skipped if there are no named tournaments with a finite average. |
| 19 | Your seat | Highlights the strongest speaking position when at least two positions have scored speeches. Hides the circuit comparison when that position is at least 0.05 points below the circuit average. |
| 21 | Growth | **Growth** highlights improvement in at least one skill between the first and last eligible tournaments. **Holding your ground** appears when all three skills are steady to one decimal place. **Your strongest showing** features the best tournament when no skill improves and at least one declines. **Your starting point** appears with one eligible tournament. Skipped when there are no eligible tournaments. |
| 23 | Your partner in crime | Shows the most frequent teammate by tournament count. Each drawing's hair follows the API's `g` / `partner_g`. Skipped when there are no named teammates with positive counts. |
| 24 | Across the floor | Shows the opponent or opponents tied for most debates. Up to three names are shown, with an additional count for any others. Each displayed rival gets a bar if their recorded wins and losses form a valid record. A zero-win record gives a 0%–100% bar when losses are recorded. If there are no usable results for a rival, the slide shows the encounter count. Skipped if no named opponent has a positive debate count. |
| 26 | Schools League | Shows points and tournament results when the league record has positive points. |
| 27 | Your card | Shows the collectible share card. The speaker average stays on the card even when it is below the circuit average. |
| 29 | That’s a wrap | Closes with the classroom scene and options to view the card, take the quiz or restart. |

The [debater mapper](src/DebaterMapper.js) sets debater slide order and eligibility. The [slide registry](src/slides/registry.js) maps slide types to components.


### Debater teasers

The full demo has 29 slides, including ten four-second teasers. Each teaser appears only when its reveal is eligible and supports pause and tap-to-skip.

| Before | Setup | Reveal line |
| --- | --- | --- |
| Out-rounds | The tabs are out. | Did you break? |
| Your biggest win | Every season has its moments. | Remember this one? |
| Speaker rank | Fine. Here's what you actually came for. | Your speaker rank. |
| Your best speech | Some speeches you'd rather forget. | Not this one. |
| Speaker scores | | But your season kept moving. |
| Your scoresheet | | Let's see what built those scores. |
| What wins your rounds | | Did it make the difference? |
| Your best tournaments | Everyone has a favourite tournament. | It's the one that gave them speaks. |
| Growth | | And you didn't stand still. |
| Other Growth modes | | Every season tells a different story. |
| Your partner in crime | Enough about you. | Who put up with you all season? |
| Schools League | Personal glory is nice. | What did your school get out of it? |
| Closing | | That's your season, on one card. |

The full-screen teasers replace direct object transitions between the scenes they separate. Your scoresheet flows directly into Your edge through the existing skill animation. Your partner in crime flows directly into Across the floor through its existing transition. The 'Did you break?' teaser slides in from the left as a card, then moves right to reveal Out-rounds. The Speaker scores slide shows its chart and first-to-last comparison without the former Best speech footer.

The speaker-rank teaser falls in from above with a small bounce. The partner teaser also carries the line “Some stood beside you. Others stood across the floor.”

Results to Debate themes keeps its inkblot transition. Cream text reveals “Some topics” and then “felt like home.” over the paprika ink. The sentence holds briefly before the ink clears and the themes animation begins. It shares the transition's pause behaviour and adds no progress segment.

## Judge Wrapped

The [local judge demo](http://127.0.0.1:5183/?demo=judge#slideshow) has 20 slides, including five teasers. The [judge mapper](src/JudgeMapper.js) sets their eligibility and order. Numbers shift as unavailable slides and their teasers are removed.

| Demo position | Slide | Content and conditional paths |
| --- | --- | --- |
| 01 | Welcome | Greets the judge with the classroom scene and their round and tournament totals. |
| 02 | Rounds judged | Shows prelim and out-round tiles, plus Tournaments and Chaired rounds pills that rise into view. The chaired pill appears only for a positive count. Requires at least one judged round. |
| 03 | Listening time | Round tiles move into the clock. The centre timer counts up with concentric pixel rings, each representing 24 hours. The dial shows only the rings needed, up to three. Beyond 72 hours, it labels the cap and the timer keeps the full total. Time is estimated from judged rounds multiplied by 56 minutes. |
| 04 | Activity by round | Shows prelim and out-round activity with available ranks and circuit averages. Appears for a positive judged-round total, including when per-round ranks are missing. |
| 05 | Activity teaser | “Nobody forced you to do this.” followed by “So where did you rank?” |
| 06 | Activity | Counts down from the total number of judges to the activity rank while the track fills. Requires positive judged rounds, a positive integer activity rank and a positive judge population. |
| 07 | Noticeboard | Shows tournament participation by ballot count. Requires at least two tournaments with positive ballots. Displays up to nine notices and counts any others. |
| 08 | Scoring teaser | “You spent all year scoring speeches.” followed by “Time to score your scoring.” |
| 09 | Your average score | Compares scores by speaker position and the overall average. Requires an overall average, averages for all three substantive positions and at least 12 scored speeches across those positions. |
| 10 | Comparison teaser | “You handed in the ballot.” followed by “How did your scores compare?” One teaser leads into the available strictness and leniency slides. |
| 11 | The red pen | Shows the share of compared speeches scored strictly and the estimated total points below the comparison score. Requires a positive harshness count and a finite harshness metric. |
| 12 | Feeling generous | Shows the share scored leniently and the estimated total points above the comparison score. Requires a positive leniency count and a finite leniency metric. |
| 13 | Your judging DNA | Animates the balance scale and displays the overall sentiment. Requires a finite sentiment value. |
| 14 | Skills teaser | “A good speech can win you over.” followed by “What drove your scores?” |
| 15 | What you reward | Shows Content, Style and Strategy scoring tendencies. Requires a tilt value for all three categories. |
| 16 | Votes teaser | “Prop has a theory. So does Opp.” followed by “Where did your votes go?” |
| 17 | Two benches | Shows Proposition and Opposition votes. Requires at least five votes in total. |
| 18 | Dissenting votes | A tilted envelope unseals, the folded ballot rises and the envelope drops away. The dissent rate stamps onto the ballot, followed by a line about seeing the round differently. Uses a valid supplied rate from 0 to 100, or calculates it from nonnegative integer minority and majority counts. Zero dissent is supported. Counts appear only when they agree with the rate to one decimal place. |
| 19 | Your card | Shows rounds, listening time, activity rank or tournament count, and the available average score. Adds the pen badge and a Content, Style or Strategy icon badge when supported by the data. Playback holds here. |
| 20 | That's a wrap | Returns to the classroom and offers the quiz, card and restart. Playback holds here. |

### Teasers and playback

Each teaser lasts four seconds and appears only when its reveal is eligible. The setup appears first, followed by the larger line. The strictness and leniency sequence shares one teaser, even when only one of those slides is available.

Teasers use the existing tap, swipe, keyboard and progress-bar navigation. Pausing holds their animations. Still previews and reduced motion show settled content.

### Scoring statistics and card badges

Strictness and leniency percentages use the corresponding speech count divided by the compared-speech total. If that denominator is unavailable, the slide shows the count. Point totals are estimates calculated from the absolute rounded mean difference multiplied by the corresponding speech count.

The pen badge uses the existing 12-speech minimum. The Red Pen requires harsh cases to exceed neutral cases and be at least 1.5 times lenient cases. The Golden Pen uses the reverse comparison. Other eligible splits receive The Even Hand.

The skill icon badge uses the highest category tilt when it reaches 0.3. Judges without a clear qualifying preference receive no skill badge.

### Sharing both cards

Share card prepares a settled PNG before the tap and opens the phone's native file-sharing menu on supported browsers. Save image downloads the PNG. Unsupported or failed sharing falls back to a download, while cancelling the share menu leaves the user on the card.

The export includes the card artwork and canvas portrait. Physical phone verification of the native share menu is still pending.

Each card is assigned one of six portraits, and "Change gender or portrait" under the card offers all six. Debaters use the school portrait set, and adjudicators use the adult portrait set. The API's `g` (`M` or `F`) limits it to the three matching portraits, or any of the six when it is missing. The pick is derived from the person's name, so it looks random but stays the same every time they open Wrapped. A choice is saved on the device, and "You" on the partner slide follows it. Replay and quiz links are hidden on short debater card layouts to keep the share buttons accessible.
