use std::{fs, io, path::Path};

fn copy(from: &Path, to: &Path) -> io::Result<()> {
    if from.is_dir() {
        fs::create_dir_all(to)?;
        for entry in fs::read_dir(from)? {
            let name = entry?.file_name();
            copy(&from.join(&name), &to.join(&name))?;
        }
    } else {
        fs::copy(from, to)?;
    }
    Ok(())
}

fn stage() -> io::Result<()> {
    let dist = Path::new("dist");
    if dist.exists() {
        fs::remove_dir_all(dist)?;
    }
    fs::create_dir_all(dist)?;
    for item in [
        "index.html",
        "favicon.svg",
        "apps",
        "engines",
        "packages",
        "vendor",
        "brand",
    ] {
        println!("cargo:rerun-if-changed=../{item}");
        copy(&Path::new("..").join(item), &dist.join(item))?;
    }
    let page = dist.join("index.html");
    let html = fs::read_to_string(&page)?;
    fs::write(
        page,
        html.replace(
            "connect-src 'none'",
            "connect-src ipc: http://ipc.localhost",
        ),
    )
}

fn main() {
    stage().expect("could not stage the web app");
    tauri_build::build();
}
