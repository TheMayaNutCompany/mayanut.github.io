# MayaNut language pages

Run `python3 site-source/build.py` from the repository root to update generated pages in all six languages. The build uses the Python standard library. Edit the page/label dictionaries and the shared navigation in the generator; commit the generated files with the source. The language selector takes visitors to the equivalent page, rather than making them start over at the homepage.

The existing English homepage, long-form English pages, English Store and product pages, and Spanish About page are retained separately to protect their layouts and content. Check or update their navigation when changing top-level routes. Update sitemap.xml when adding or removing routes. Feedback opens an email draft through the visitor’s own email app; no feedback is collected by this site. The English policy pages remain the source for their non-English reference pages.
