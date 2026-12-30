# Conex Map

3D map of container sellers, modifiers, depots and modular builders. Plain HTML, CSS and JavaScript, with no build step. Netlify publishes the `public` folder.

There is no site password. Anyone with the link can open the map and read `public/data.json`. Search engines are asked not to list it.

## Views
- Stacks: 3D container stacks that split apart as you zoom
- Points: one dot per location
- Networks: companies in three or more cities
- Gaps: metros with few or no listed container modifiers

## Lookout (hidden)
Click the Conex Map logo three times, or open `/#lookout`, and paste the Container site watch team link. The list loads live from Supabase and needs the team key. Never commit the key or the list to this repo.

## Files
- `public/data.json`: companies, locations and metros
- `public/geo.json`: state and country outlines
- `public/app.js`, `style.css`, `index.html`: the site
- `public/vendor/`: deck.gl 9.1.14 (MIT)
