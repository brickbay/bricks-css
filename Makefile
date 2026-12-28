PORT ?= 8080

.PHONY: test typecheck check site-build site-serve site

test:
	node --test

typecheck:
	tsc --noEmit

check: typecheck test

site-build:
	node scripts/build-site.mjs

site-serve: site-build
	python3 -m http.server $(PORT) --directory _site

site: site-serve
