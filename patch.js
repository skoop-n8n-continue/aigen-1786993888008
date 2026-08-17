const fs = require('fs');
let css = fs.readFileSync('styles.css', 'utf8');

css = css.replace(
  /\.section-box \{[\s\S]*?\}/,
  `.section-box {
  background: #fff;
  display: flex;
  flex-direction: column;
  border: 2px solid #da291c;
  border-radius: 4px;
}`
);

fs.writeFileSync('styles.css', css);
