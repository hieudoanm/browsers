TYPESCRIPT_DIR = ../typescript
V3 = $(TYPESCRIPT_DIR)/dist/v3
ARTIFACTS = ../download
NAME = browserverless-companion
SAFARI_APP = Browserverless Companion
SAFARI_IDENTITY ?= -


.PHONY: safari clean


safari:
	$(MAKE) -C $(TYPESCRIPT_DIR) build
	rsync -a --delete --exclude .gitkeep $(V3)/ Resources/
	xcodebuild -project BrowserverlessCompanion.xcodeproj \
		-scheme BrowserverlessCompanion -configuration Release \
		-derivedDataPath build/dd \
		CODE_SIGN_IDENTITY="$(SAFARI_IDENTITY)" build
	mkdir -p $(ARTIFACTS)
	rm -f $(ARTIFACTS)/$(NAME)-safari.zip
	cd "build/dd/Build/Products/Release" && \
		zip -r -y $(CURDIR)/$(ARTIFACTS)/$(NAME)-safari.zip "$(SAFARI_APP).app"


clean:
	rm -rf build
