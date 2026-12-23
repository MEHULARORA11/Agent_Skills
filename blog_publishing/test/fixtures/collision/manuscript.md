A dot moves across a game screen. A wall stands in the middle. In one frame the dot is on the left. In the next it is on the right, sailing away as if the wall were made of air.

The collision test works perfectly every time it runs. The catch is **when it runs**.

## What did the game see?

Imagine a one-dimensional track with a solid wall from position 5 through position 7. The dot has no width. It travels at a constant speed from 0 to 12 in one tick. We will ignore any bounce so we can study detection on its own. All the numbers here come from this invented example.

Pause halfway across. Where is the dot, and did the game check that position?

At half a tick the dot is at 6, right inside the wall. A game that checks only at the start and end sees 0 and 12. Both checks say clear. The missing observation lies between them. This is one way a moving object can appear to pass through a barrier.

## The extra check that loses a hit

Split that same tick into two equal intervals. The game now visits 0, 6 and 12. The middle check catches the dot. It seems reasonable to expect three intervals to work at least as well.

Compare the two schedules. Find the middle check from the first schedule in the second one.

It disappeared. Three equal intervals put the checks at 0, 4, 8 and 12. One lands just before the wall and another just after it. We changed the spacing of every interior check. Keeping the original midpoint and adding another check would have preserved the hit.

## When does another interval help?

With a travel distance of 12 and a choice of equal intervals, divide 12 by the number of intervals to get the distance between checks. For four intervals that distance is 3. The interior checks land at 3, 6 and 9.

Try four intervals, then five. Predict which check, if any, will land inside the wall.

Four intervals find the wall at 6. Five put the nearest checks at 4.8 and 7.2, just outside. Six put a check back at 6. It is tempting to turn this into an even-number rule.

Seven intervals break that rule. The third and fourth checks land at about 5.14 and 6.86. Both are inside. Once the distance between checks is no greater than the wall's width, a straight crossing cannot fit between checks without touching this closed interval.

## Ask about the path

For this toy world we can ask a more direct question. Does the stretch of track the dot travels overlap the wall? Start with the smaller and larger of the two endpoint positions. If the larger is below 5 or the smaller is above 7, the trip misses. Otherwise it touches the wall somewhere along the way.

Try reversing direction. A dot moves from 9 to 3 in one tick. Does the same test still work?

The covered positions run from 3 through 9. They include the whole wall, so the dot hits. On the way back the first contact is at 7. It travels 2 of its 6 units before contact, one third of the tick.

This shortcut relies on a fixed wall and straight motion along one line. If a dot can turn around mid-tick and end where it started, its two endpoints alone no longer tell you how far it went. You need evidence about the path it actually took.
