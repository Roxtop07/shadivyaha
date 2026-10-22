// Find elements causing horizontal overflow
const vw = document.documentElement.clientWidth
const bad = []
document.querySelectorAll('body *').forEach((el) => {
  const r = el.getBoundingClientRect()
  if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
    const cls = String(el.className && el.className.baseVal !== undefined ? el.className.baseVal : el.className)
    bad.push(
      el.tagName +
        ' [' +
        cls.split(' ').slice(0, 4).join(' ').slice(0, 70) +
        '] w=' +
        Math.round(r.width) +
        ' right=' +
        Math.round(r.right)
    )
  }
})
JSON.stringify(bad.slice(0, 10))
