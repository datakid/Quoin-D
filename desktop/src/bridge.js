;(() => {
  const blobs = new Map()
  const create = URL.createObjectURL
  const revoke = URL.revokeObjectURL
  const click = HTMLAnchorElement.prototype.click
  URL.createObjectURL = value => {
    const url = create.call(URL, value)
    blobs.set(url, value)
    return url
  }
  URL.revokeObjectURL = url => {
    blobs.delete(url)
    revoke.call(URL, url)
  }
  const save = async (blob, name) => {
    const bytes = new Uint8Array(await blob.arrayBuffer())
    await window.__TAURI_INTERNALS__.invoke('save_file', bytes, {headers: {'x-name': encodeURIComponent(name)}})
  }
  HTMLAnchorElement.prototype.click = function () {
    const blob = blobs.get(this.href)
    if (this.download && blob instanceof Blob) return void save(blob, this.download).catch(console.error)
    return click.call(this)
  }
})()
