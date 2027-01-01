# Flip Finder

Enter a budget, area and category. Flip Finder suggests used items that tend to resell well, gives the most you should pay, and opens live searches on Facebook Marketplace and Craigslist with your filters filled in. A deal checker works out the profit on any listing you find.

## Put it online with GitHub Pages

1. Sign in at github.com and create a new **public** repository named `flip-finder`.
2. On the new repository page, choose **uploading an existing file**.
3. Drag in all the files from this folder, then choose **Commit changes**.
4. Open **Settings**, then **Pages**. Under **Branch**, pick `main` and `/ (root)`, then **Save**.
5. After a minute or two the site is at `https://YOUR-USERNAME.github.io/flip-finder/`.

## Specific listings

The site cannot read Facebook or Craigslist itself. **Copy request and open Claude** copies a request for specific listings that fit your search; paste it into Claude to run it.

## Ask AI

Paste a listing under **Ask AI about a deal**. The button copies a full question and opens Claude, where you paste it and can add photos. The site holds no AI key and has no AI bill.

## Good to know

- The site does not read or rank listings itself. It opens each marketplace's own search.
- Facebook may ask you to log in. Set the search distance on Facebook, since links cannot carry it.
- Resale prices are rough estimates written by hand. Check eBay sold prices before buying.
- Saved deals stay in your browser and are not sent anywhere.

## Change items, prices or cities

Everything is in `data.js`.
