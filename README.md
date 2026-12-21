# The Observer — Quote Studio

A small, browser-based quote-card editor for **The Observer**. Edit the quote and attribution directly on the card, then export the result as a high-resolution PNG or JPG.

## Features

- Edit quote text and author directly in the preview.
- Keep pasted content as plain text instead of importing rich-text formatting.
- Export the card and its surrounding background at 3× scale.
- Responsive layout for desktop and mobile screens.
- No framework, build step, package manager, or backend required.

## Run locally

The project is static. You can open **index.html** directly, but using a local HTTP server is recommended:

~~~bash
python -m http.server 8000
~~~

Then open [http://localhost:8000](http://localhost:8000).

## Deploy

The repository can be deployed as a static site using GitHub Pages, Netlify, Vercel, or any standard web server. Set the publish directory to the repository root; there is no build command.

For GitHub Pages, select **Deploy from a branch**, choose the **main** branch, and use the **/ (root)** folder.

## External resources

The page loads Google Fonts, the quote-card photograph from Unsplash, and html2canvas from cdnjs. An internet connection is required for those resources. If the photograph cannot load, the card displays a gradient fallback; image export still requires the html2canvas library.

## Project structure

~~~text
.
├── .gitignore
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── index.html
├── LICENSE.txt
└── README.md
~~~

## Editing

Select the quote or author text in the card preview and type. Press Enter to add a line in the quote; Enter in the author field ends editing. Use the PNG or JPG button to save the card.

## License

This project is released under the MIT License. See [LICENSE.txt](./LICENSE.txt).