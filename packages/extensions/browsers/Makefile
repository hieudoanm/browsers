BUILD = .build
V2 = dist/v2
V3 = dist/v3
ARTIFACTS = download
NAME = browserverless-companion
BIN = node_modules/.bin

.PHONY: build package lint typecheck clean

build: typecheck
	$(BIN)/rimraf $(BUILD) $(V2) $(V3)
	mkdir -p $(BUILD)
	$(BIN)/esbuild src/background/index.ts --bundle --format=iife --target=es2022 --outfile=$(BUILD)/background.js
	$(BIN)/esbuild src/popup/index.ts --bundle --format=iife --target=es2022 --outfile=$(BUILD)/popup.js
	$(BIN)/esbuild src/options/index.ts --bundle --format=iife --target=es2022 --outfile=$(BUILD)/options.js
	mkdir -p $(V3)
	cp $(BUILD)/background.js $(BUILD)/popup.js $(BUILD)/options.js $(V3)/
	cp public/manifest/v3/manifest.json $(V3)/manifest.json
	cp public/popup.html public/popup.css public/options.html $(V3)/
	cp -R public/icons $(V3)/icons
	mkdir -p $(V2)
	cp $(BUILD)/background.js $(BUILD)/popup.js $(BUILD)/options.js $(V2)/
	cp public/manifest/v2/manifest.json $(V2)/manifest.json
	cp public/popup.html public/popup.css public/options.html $(V2)/
	cp -R public/icons $(V2)/icons

package: build
	mkdir -p $(ARTIFACTS)
	rm -f $(ARTIFACTS)/$(NAME)-v2.zip $(ARTIFACTS)/$(NAME)-v3.zip $(ARTIFACTS)/$(NAME)-v3.crx $(ARTIFACTS)/$(NAME)-v2.xpi $(ARTIFACTS)/$(NAME)-v3.xpi
	cd $(V2) && zip -r $(CURDIR)/$(ARTIFACTS)/$(NAME)-v2.zip .
	cd $(V3) && zip -r $(CURDIR)/$(ARTIFACTS)/$(NAME)-v3.zip .
	python3 scripts/make-crx.py $(V3) $(CURDIR)/$(ARTIFACTS)/$(NAME)-v3.crx $(CURDIR)/$(BUILD)/crx-key.pem
	$(BIN)/web-ext build --source-dir $(V2) --artifacts-dir $(ARTIFACTS) --filename $(NAME)-v2.xpi --overwrite-dest
	$(BIN)/web-ext build --source-dir $(V3) --artifacts-dir $(ARTIFACTS) --filename $(NAME)-v3.xpi --overwrite-dest

lint: build
	$(BIN)/web-ext lint --source-dir $(V2)
	$(BIN)/web-ext lint --source-dir $(V3)

typecheck:
	$(BIN)/tsc -p tsconfig.json --noEmit

clean:
	$(BIN)/rimraf $(BUILD) $(V2) $(V3) $(ARTIFACTS)
