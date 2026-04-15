# Using the Storyblok CLI
You can get the JSON structure of your Storyblok content or components using the CLI with the pull-components

The Storyblok CLI allows you to download your component schemas as JSON files, which is useful for version control and migration purposes/

## Install the CLI

https://www.storyblok.com/docs/packages/storyblok-cli

```
npm install -g storyblok@latest
```

1. Log in to the CLI:
Your personal access token can be found in your "My Account" section in the Storyblok app.
https://app.storyblok.com/#/me/account?tab=token
Make sure you're not already logged into a diferent storyblok account 

```
storyblok login --token <YOUR_PERSONAL_ACCESS_TOKEN>

```

2. Pull components as a single JSON file

```
storyblok components pull --space <YOUR_SPACE_ID>

```
This command will download a components.json file to a local directory, typically `.storyblok/components/<YOUR_SPACE_ID>/`.


3. Pull components into separate JSON files

```
storyblok pull-components --space <YOUR_SPACE_ID> --separate-files
# or using the shorthand flag
storyblok pull-components --space <YOUR_SPACE_ID> -sf
```

This option creates a separate JSON file for each component and its presets. 


# If you use React islands, do it selectively:

`client:visible` for below-the-fold sections

`client:idle` if it’s non-critical

`client:load` only for the stuff above the fold that must be interactive immediately