# Stronger Me

Small steps. A stronger you. At your own pace.

Unzip Stronger-Me.zip first. Keep the files together, with index.html at the top level. There is no build step, subscription or app account. Nothing has been published.

## Try it privately on a computer

1. If you already have Python 3, go to step 2. Otherwise, install Python 3 from python.org using its installer or skip to the optional hosting instructions below.
2. Open the unzipped folder. On Windows, type cmd in the folder address bar and press Enter. On a Mac, open Terminal, type `cd ` with a space, drag the unzipped folder into Terminal and press Return.
3. On Mac run `python3 -m http.server 8000 --bind 127.0.0.1`. On Windows run `py -m http.server 8000 --bind 127.0.0.1`.
4. Visit http://localhost:8000/ in your browser. Opening index.html directly skips the offline setup. Stop the server with Control+C when done.

## Put it on your iPhone using GitHub Pages

Only do this when you want to publish. The free public option makes the files and site visible to anyone. Your entries stay on your device. Use a dedicated GitHub account for this app if you also host other projects, since sites sharing the same hostname can access the same browser storage. Never upload backups, private photos or personal details.

1. Sign in to github.com on a computer. Choose **+ → New repository**. Name it **stronger-me**, select **Public**, and create it.
2. Choose **uploading an existing file** or **Add file → Upload files**. Drag in the contents of the unzipped folder. Check that index.html appears directly in the file list. Choose **Commit changes** to save.
3. In that repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, then **main**, **/ (root)** and **Save**.
4. Wait a few minutes. Copy the site address shown on the Pages screen. It should look like https://YOUR-USERNAME.github.io/stronger-me/ with your username in place of YOUR-USERNAME. A missing page usually means deployment is still running or index.html is inside an extra folder.
5. Open that address in Safari on your iPhone. Tap **Share → Add to Home Screen**. If necessary scroll down or choose **Edit Actions**. Enable **Open as Web App** if shown. Tap **Add**.
6. Launch Stronger Me from its new icon while online. In Settings, scroll to **Your data** and wait for **Ready for offline use**. Start entering personal data from the installed icon. Safari and the installed app may keep separate records.

## First workout and quick tests

- Choose **Today → Straight home**. Review the movement guide. Adjust time, reps, rounds and breaks. Start light. Stop if you feel pain or dizziness. The drawings are simplified position guides.
- Try Pause, Resume and Skip. Switch away for a few seconds and come back. The timer uses elapsed time. Finish early to save a partial session. Active time counts running exercise intervals, excluding pauses, scheduled breaks and skipped time. Pause when you take an extra break. Closing or reloading mid-workout can lose the unfinished session.
- In **My Week**, tap a record to edit or delete it. Add a manual activity and check the previous week. Weeks start Monday. A partial session counts toward the session goal.
- In **Progress**, add an optional check-in. Switch between Weekly and Monthly for six periods of averages. A dash means no record. Use consistent units. For a dumbbell trend, enter weight per hand in a check-in. The optional free text on a workout stays in its history.
- In **Settings**, set preferences and tap **Save settings**. Preferred minutes apply to Workouts. Today uses each scenario’s suggested length. Equipment is a personal reference.
- After offline setup, turn on airplane mode and turn off Wi-Fi. Reopen from the icon, try a workout and log a test activity. Reconnect afterward.

## Protect your entries

Export regularly, especially before updating, switching devices, clearing website data or removing the icon. Browser storage can be cleared by your device. There is no automatic sync or recovery service.

1. Tap **Settings → Export backup**. Save the JSON file in a private location such as **Files → On My iPhone**. It contains readable, unencrypted personal information. Keep it separate from the app files.
2. To restore, export the current records first. Choose **Settings → Import backup** and select the saved file. Confirm only if you want it to replace all current entries and preferences. Check My Week and Progress afterward.
3. **Reset all data** permanently removes local records and settings after confirmation. It leaves exported copies alone.

## Updating later

Keep the site address and device the same. Export first. Upload the revised files to the same repository. In sw.js increase the number in the cacheName line for each release, for example from "1" to "2", before committing the updated files. The app cache and personal records are stored separately. After deployment, open online, wait a minute, close all app windows and site tabs, then reopen. Avoid clearing website data. If you change addresses, restore your backup.

## Device support and testing

The app uses localStorage, a service worker and relative paths. It has no analytics, ads or external runtime dependencies. GitHub receives ordinary site requests when hosting it. Navigation icons come from Lucide, with license included.

Chromium tests covered workout choices, timer controls and simulated elapsed time, logging, charts, preferences, offline reload, backup recovery, invalid file rejection and keeping a setting through a cache update. Layout checks covered widths from 320 to 1440 pixels. Physical iPhone installation, VoiceOver, screen wake, background suspension and audible cues still need device checks.

Voice requires an available local English speech voice. The test browser had none. Audio may be muted or suspended by iOS. The app requests screen wake where supported. If iOS suspends the page, the timer catches up when it resumes, but missed audio is not replayed. If the phone closes the page, use manual logging. Reminders appear only while the app is visible during the chosen minute. For alerts with the app closed, use the iPhone Reminders app.
