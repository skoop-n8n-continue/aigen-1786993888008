import sys

content = open("styles.css").read()
if "body.loaded" not in content and "#app-container.loaded" not in content and "opacity: 0" not in content:
    content = """
body {
    opacity: 0;
    transition: opacity 0.3s ease;
}
body.loaded {
    opacity: 1;
}
""" + content
    open("styles.css", "w").write(content)
