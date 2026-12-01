# Instagram posting

Nothing is posted unless an entry you approved sits in `posts.json`.

## Queue a post

1. Put the pictures (carousel: 2 to 10 JPEGs, exactly 1080x1350; image: one such JPEG) or the video (reel: one `.mp4`, optional cover JPEG) in this folder.
2. Add an entry to `posts.json`:

       {"id": "2026-10-15-manager", "account": "nokime.manager", "at": "2026-10-15T15:30:00+02:00",
        "type": "carousel", "media": ["social/2026-10-15-manager-1.jpg", "social/2026-10-15-manager-2.jpg"],
        "caption": "..."}

   `account` is `nokime.manager`, `nokime.jobs` or `nokime.fr`. A reel has `"type": "reel"`, `"media": ["social/x.mp4"]` and optionally `"cover": "social/x.jpg"`. A single picture has `"type": "image"` and `"media": ["social/x.jpg"]` (1080x1350, like a carousel's). The caption has no `#` and is at most 2 200 characters; two posts of one account never share a caption.
   `at` carries Paris's offset for that day: `+02:00` until 25 Oct 2026, `+01:00` from then on, and `Z` is refused. `check.py` says what to write.
3. `python3 tools/check.py` must pass. Push to main: the site goes live (nokime.fr/social/...) once the deploy gate lets it, and Instagram fetches the files from there.

## When it posts

At the `at` minute. Two clocks start an entry's run. The first is a job on Gabriel's Mac (every 10 min from 15:00 to 21:00 Paris; `~/Projets/nokime-entreprise/social/ontime/nokime-ontime.py`): it starts each due entry by `id`, up to 3 hours late, and again if that run failed (3 starts at most). The second is the workflow's own schedule, every 2 hours: GitHub starts it hours late, so a start waits for each entry's minute and then starts that entry's run too. A scheduled start can take an entry that is up to 5 h 30 ahead of it or up to 3 hours behind it. Only a run by `id` publishes, and GitHub runs one at a time per entry, so two starts of the same entry never post it twice. A run reads the queue from main again before each entry and after each wait, so an entry you remove or change is not posted in its old form (a changed one is posted by a later start). An entry edited after it went out is a new post to the duplicate check: change a caption on Instagram, not in the queue. To post one entry right now: Actions, "Instagram posts", Run workflow, give its `id`. "Dry run" validates and shows what is due, and posts nothing.

## Failure messages

- `IG_USER_ID_X and IG_TOKEN_X are not both set`: that account has no keys yet (below).
- `deploy pending (the deploy gate has not moved live yet)`: nokime.fr does not serve the file as committed. Check that the push passed its checks and the site updated, then run it by `id`.
- `already up`: a post with that caption is among the account's latest 50. Not an error.
- `not posting blind`: Instagram's list of the account's posts could not be read, so the duplicate check could not run. The next start retries.
- `Instagram refused ...`: Instagram's own error text follows (an expired token and a picture of the wrong size are the usual ones).
- `it may have gone out`: the publish call got no clear answer. Look at the account before running it again.
- `missed its window`: an entry's time passed, up to 24 hours ago, and no start reached it; it is not on the account. The run fails so GitHub emails you. Run it by `id`, or remove the entry.
- `keys belong to @...`: the token stored under that account's name is another account's. Nothing was posted; store that account's own key under its name.
- `changed or removed after this run started`: the entry was edited or taken out of the queue while the run held. Not an error.
- `too close to the 6 h job limit`: the run waited too long to publish safely; the next start posts it.
- `a clock started this run and it runs past ...`: a run started by a clock reached the publish step more than 3 h 30 after the entry's time, so it posted nothing rather than post in the night. Run it by `id` when you want it out.
- `could not start the entry's own run`: a scheduled start could not start the run that posts. The Mac's clock or the next scheduled start does it.

Do not cancel an "Instagram post ..." run in the two minutes after it published: the wait is what lets the next run see the post.

## Keys

Each account has two repository secrets, `IG_TOKEN_<ACC>` and `IG_USER_ID_<ACC>` (`ACC` = `NOKIME`, `JOBS`, `MANAGER`), set on 7 Oct 2026 through the Instagram business login of the Meta app and stored with `gh secret set`, never pasted anywhere else. A key lasts 60 days.

A `SECRETS_PAT` secret (a personal access token allowed to write secrets) lets the weekly refresh renew the keys before their 60 days end. Without it the weekly run fails (and GitHub emails you) rather than let the keys expire quietly.
