package main

import (
	"io"
	"log"
	"os"
	"testing"
)

// The program in an AppImage runs from a read-only mount of the file, so an
// update has to replace the file the user started, with the release's AppImage.
func TestAnAppImageUpdatesTheFileItWasStartedFrom(t *testing.T) {
	const image = "/home/jane doe/Apps/TrickWork.AppImage"
	t.Setenv("APPIMAGE", image)

	u := newUpdater(log.New(io.Discard, "", 0))

	if u.Path != image {
		t.Errorf("the update replaces %q, want the AppImage", u.Path)
	}
	for platform, want := range map[string]string{
		"linux/amd64": "trickwork-linux-amd64.AppImage",
		"linux/arm64": "trickwork-linux-arm64.AppImage",
	} {
		if got := u.Assets[platform]; got != want {
			t.Errorf("%s fetches %q, want %q", platform, got, want)
		}
	}
}

func TestTheBareProgramUpdatesItself(t *testing.T) {
	t.Setenv("APPIMAGE", "")

	u := newUpdater(log.New(io.Discard, "", 0))

	if u.Path != "" {
		t.Errorf("the update replaces %q, want the running program", u.Path)
	}
	if got := u.Assets["linux/amd64"]; got != "trickwork-linux-amd64" {
		t.Errorf("linux/amd64 fetches %q", got)
	}
}

// GTK in an AppImage has to load images through the loaders the AppImage
// carries: the system's are built against a newer librsvg than the bundled one,
// and GTK aborts on the first SVG icon it cannot load.
func TestAnAppImageLoadsImagesThroughItsOwnLoaders(t *testing.T) {
	t.Setenv("APPDIR", "/tmp/.mount_TrickWa1b2c3")
	t.Setenv("GDK_PIXBUF_MODULE_FILE", "/usr/lib/x86_64-linux-gnu/gdk-pixbuf-2.0/2.10.0/loaders.cache")

	useAppImageLoaders()

	const want = "/tmp/.mount_TrickWa1b2c3/usr/lib/gdk-pixbuf-2.0/2.10.0/loaders.cache"
	if got := os.Getenv("GDK_PIXBUF_MODULE_FILE"); got != want {
		t.Errorf("GTK loads images through %q, want %q", got, want)
	}
}

func TestOutsideAnAppImageGTKKeepsTheSystemLoaders(t *testing.T) {
	t.Setenv("APPDIR", "")
	t.Setenv("GDK_PIXBUF_MODULE_FILE", "")

	useAppImageLoaders()

	if got := os.Getenv("GDK_PIXBUF_MODULE_FILE"); got != "" {
		t.Errorf("GTK loads images through %q, want the system's loaders", got)
	}
}
