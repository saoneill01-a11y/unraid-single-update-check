# Single Update Check

An Unraid plugin that adds **Check for update** to each Docker container's menu, so you can check one container without checking them all.

On the author's server, checking every container takes about 20 seconds. Checking one takes about 1 second.

## Install

In Unraid, go to **Plugins → Install Plugin**, paste this address, and click **Install**:

```
https://raw.githubusercontent.com/saoneill01-a11y/unraid-single-update-check/main/single.update.check.plg
```

Requires Unraid 6.12 or later.

Confirmed working on Unraid 7.4.1. If you use another version, please [report any problems](https://github.com/saoneill01-a11y/unraid-single-update-check/issues) and include your Unraid version.

## Use

Click a container's icon on the Docker page or the Dashboard, then choose **Check for update**.

- On the Docker page, the result appears in the Version column.
- On the Dashboard, the result appears in a popup.
- On Unraid 7, containers that Unraid didn't create (such as Compose stacks) also show the result in a popup.
- The check is per image, so containers that share an image and tag all get the new status.

## Release a new version

1. Edit the files in `src/`.
2. Add the new version's notes to `CHANGES` in `build.js`.
3. Run `node build.js 2027.01.15`, using the release date as the version. For a second release on the same day, add a letter: `2027.01.15a`.
4. Commit and push to `main`. Unraid offers the update the next time it checks for plugin updates.

## License

[MIT](LICENSE)
