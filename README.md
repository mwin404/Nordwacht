# Nordwacht for T3 Code

A dark, animated pixel art theme for [T3 Code](https://t3.codes). A Viking and a wolf patrol a snowy ridge while a bear wanders past two firelit longhouses. Watch the sky above the left peak for the North Star.

**[Download Nordwacht](https://github.com/mwin404/Nordwacht/releases/latest/download/nordwacht.json)** · [View JSON](https://raw.githubusercontent.com/mwin404/Nordwacht/master/nordwacht.json) · [Preview file](nordwacht.html) · [Report a problem](https://github.com/mwin404/Nordwacht/issues/new)

![Night scene with a Viking, wolf and bear beneath the North Star, with a fire between two longhouses](assets/nordwacht.png)

## Install

1. Download the theme above and copy the contents of the JSON file, or use **View JSON** to copy it directly.
2. In T3 Code, open **Settings → Themes → Import theme** and paste the JSON.
3. Confirm the import, select **Nordwacht** and use dark mode.

The single JSON file includes the palette, artwork and animation. It needs no separate image, script or network request. Use a desktop or web client with custom theme CSS support. Mobile theming is not supported.

## Motion and readability

The characters stay near the lower corners to keep the middle of the chat clear. Reloading the scene restarts all timers.

The fjord stays visible between the wooded banks, even with reduced motion enabled. With animations on, a longship crosses the water every 20 minutes.

| Event | First appearance (min:sec) | Repeats every |
| --- | ---: | ---: |
| North Star | 0:03 | 2 min 30 sec |
| Odin's ravens, Hugin and Munin | 1:15 | 1 min 15 sec |
| Bear sleeps for three minutes | 2:00 | 5 min |
| Avalanche | 4:00 | 4 min |
| Comet and three burning pines | 5:00 | 5 min |
| Shooting star shower | 8:05 | 8 min |
| Wolf's pit stop | 12:00 | 12 min |
| Drinking horn | 15:30 | 15 min |
| Snowman and the wolf | 18:11 | 18 min |
| Longship on the fjord | 20:06 | 20 min |
| Stolen drumstick | 22:41 | 22 min |
| Fire-breathing dragon | 25:35 | 25 min |
| Bear scare | 33:24 | 33 min |
| UFO abduction | 37:42 | 37 min |
| Bifröst | 40:20 | 40 min |
| Blood moon and howling wolf | 45:50 | 45 min |
| Thor's lightning | 46:00 | 45 min |
| Fenrir | 55:18 | 55 min |
| Santa and two reindeer | 60:00 | 60 min |
| Volcanic eruption | 70:32 | 70 min |
| Golden Viking for 30 seconds | 181:10 | 3 hours |

Enable **Reduce Motion** in your operating system and reload the client for a still scene with the star visible. This also helps if you prefer to avoid continuous animation on battery power. CPU usage has not been benchmarked.

## Preview and troubleshooting

Download [nordwacht.html](nordwacht.html) and open it locally in a browser to see the background without the chat interface. The screenshot above shows the same standalone scene.

- **Colors changed but the scene is missing?** Check that your client supports imported theme CSS and that you copied the whole JSON file.
- **Want to switch back?** Select your previous theme in Settings.
- **Found a rendering issue?** Include your client version, operating system, window size and motion preference in the [issue](https://github.com/mwin404/Nordwacht/issues). Crop out private messages and project names.

## Development

See [Contributing](CONTRIBUTING.md) for build instructions and [Changelog](CHANGELOG.md) for updates.

Nordwacht is an independent community theme by [mwin404](https://github.com/mwin404). The artwork and generator were developed with AI assistance. No open-source license has been granted.
