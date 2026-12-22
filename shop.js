'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const dialog = $('#detail');
const content = $('#content');
const cast = all('.portrait-name').map(el => el.textContent);
const types = all('.category-label').map(el => el.textContent);
const profiles = [
  'おいしいものを見つけると、ピンクの角がぴこぴこ。地球でいちばんのお気に入りは、おにぎり。みんなの分もにぎるけど、ひとつだけ、いつも大きいんだって。',
  '長い耳をリボンみたいに結んで、今日もおしゃれの研究中。雨がふったら、水たまりを鏡にしてファッションショーを始めるよ。',
  'ふかふかの雲を見つける天才。耳をおふとんにすれば、どこでもすやすや。眠りながら、次に行く星の夢を見ているよ。',
  '太陽といっしょに飛び起きる、かけっこ好きの元気っ子。うれしいと、おなかのしましまがぴかっと光るよ。今は自分の影と競走中！',
  'ぴんと立った耳で、遠くの星の声を聞いているよ。みんなが道に迷うと、だまってしっぽで行き先を教えてくれる。どこで覚えたのかは、ひみつ。'
];
const collection = [
  { type: 0, friends: [2], text: '長い耳に手を添えてみて。眠たそうなまぶたと、ちょこんと前に出した足がルルらしい、おすわり姿のぬいぐるみです。' },
  { type: 3, friends: [1], text: '両手を広げたピピのまわりに浮かぶ、小さな星と雲。持ち手は白いロープで、中に入れた小物の色が透けて見えます。' },
  { type: 1, friends: [1,2,3], text: 'ピピはさくら色、ルルは空色、ポンはたんぽぽ色。日記やお絵かきなど、使いみちに合わせて好きな表紙を選んでね。', variations: cast.slice(1,4) },
  { type: 2, friends: [1,2,3], text: 'ふっくらした顔と小さな手足がポイント。銀色のリングで、いつものかばんにお気に入りの子をつけられます。', variations: cast.slice(1,4) },
  { type: 0, friends: [1], text: '足もとまで届く長い耳が自慢のピピ。にっこり開いた口の中には、ちいさな歯が一本。おしゃれの相談にものってくれそうです。' },
  { type: 0, friends: [3], text: 'ぴょんと跳ねる直前のポン。まあるい耳とクリーム色のしましま模様が、正面からよく見えるポーズです。' },
  { type: 0, friends: [4], text: '星の声に耳をすますムム。ラベンダー色の体に、淡いしましま模様。横を向けると、まるいしっぽがのぞきます。' },
  { type: 0, friends: [0], text: 'おなかいっぱい、ごきげんなモフ。白い毛にうもれた小さな手と、木の芽みたいなピンクの角が目印です。' },
  { type: 4, friends: [0,1,2,3,4], name: '星空のＴシャツ', image: 'images/19.webp', text: '地球へ向かう5人が胸もとに勢ぞろい。白い半袖に、ルルとおそろいの空色のえり。小さな星や惑星も見つけてね。' }
];
const cards = all('.product-card');
collection.forEach((item, i) => {
  item.name ??= cards[i].querySelector('h3').textContent;
  item.image ??= cards[i].querySelector('img').getAttribute('src');
  item.variations ??= [''];
});
const articles = [
  ['ルルが雲をまくらに眠るシーンから、お昼寝グッズの絵柄が生まれました。お顔のまわりには、夢の中で見つけた黄色い星がきらり。\nルルのおすわりぬいぐるみも、新着グッズで見られます。','item-0','ぬいぐるみを見る'],
  ['第2話の舞台は地球の文房具屋さん。ピピが選んだノートにポンが星をひとつ描くと、あれれ？　星が紙から飛び出した！\n星の通り道をたどりながら、5人は地球の夜空に初めて出会います。','item-2','ノートを見る'],
  ['アニメ「もふもふ惑星」の第1話は「空からおにぎり？」。モフたちが乗った雲の船は、地球の公園にふんわり着陸。最初に出会ったのは、白くて三角のふしぎな食べものです。','story','物語のはじまりへ'],
  ['地球に着いた5人と空の旅を楽しめる壁紙を用意しました。スマホの縦画面とパソコンの横画面で、5人が座っている場所が少し違うよ。','download','かべがみを選ぶ']
];
const headlines = [...all('.news-title').map(el => el.textContent), '地球と5人のかべがみを配布中'];
const storageKey = 'mofu-cart-v1';
let cart = {};
let saved = true;
try {
  const data = JSON.parse(localStorage.getItem(storageKey) || '{}');
  for (const [key, count] of Object.entries(data)) {
    const [id, variant] = key.split('.');
    if (/^\d+\.\d+$/.test(key) && collection[id]?.variations[variant] !== undefined &&
        Number.isSafeInteger(count) && count > 0 && count <= 99) cart[key] = count;
  }
} catch { saved = false; }

function syncCart(write = true) {
  if (write) {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); saved = true; }
    catch { saved = false; }
  }
  const n = Object.values(cart).reduce((sum, count) => sum + count, 0);
  all('[data-cart]').forEach(a => a.textContent = n ? 'カート(' + n + ')' : 'カート');
}
syncCart(false);

function shelf(test, friend = -1) {
  return '<div class="shelf">' + collection.map((item, i) => {
    if (!test(item)) return '';
    const variation = item.variations.indexOf(cast[friend]);
    return `<a href="#item-${i}-${Math.max(0, variation)}"><img src="${item.image}" alt="">${item.name}</a>`;
  }).join('') + '</div>';
}
const heading = title => `<h2 class="section-title" id="detail-title" tabindex="-1">${title}</h2>`;
const link = (path, label) => `<a class="view-pill" href="#${path}">${label}</a>`;
const photo = (src, style = 'preview') => `<img class="${style}" src="${src}" alt="">`;
const note = '<p class="note">グッズはイメージです。<br>現在、販売は行っていません。</p>';

function product(i, selected) {
  const {name, image, variations, text} = collection[i];
  const options = variations.map((v, j) => `<option value="${j}" ${j === selected ? 'selected' : ''}>${v}</option>`).join('');
  return heading(name) + photo(image) + `<p>${text}</p>
    <form class="choices" data-product="${i}">
      ${variations.length > 1 ? '<label>種類　<select name="variant">' + options + '</select></label>' : ''}
      <button class="view-pill">カートに入れる</button>
    </form>` + note;
}
function cartView() {
  const entries = Object.entries(cart);
  const rows = entries.map(([key,n]) => {
    const [id,v] = key.split('.');
    const item = collection[id];
    const title = item.name + ' ' + item.variations[v];
    return `<div class="row"><img src="${item.image}" alt=""><a href="#item-${id}-${v}">${title}</a>
      <select data-count="${key}" aria-label="${title}の数量">
        ${Array.from({length: Math.min(99,Math.max(10,n+1))}, (_,j) => `<option ${n===j+1?'selected':''}>${j+1}</option>`).join('')}
      </select><button data-remove="${key}" aria-label="${title}を削除">削除</button></div>`;
  }).join('');
  const description = entries.length ? (saved ? 'このブラウザに保存しました。' : 'ブラウザに保存できません。再読み込みするとカートの中身は消えます。') : 'カートは空です。';
  return heading('カート') + rows + `<p class="note" role="status">${description}</p>` + note +
    '<div class="choices">' + link('all','グッズをさがす') +
    (entries.length ? '<button class="view-pill" id="memo">メモを保存</button>' : '') + '</div>';
}
function page(path) {
  const [section, id, v] = path.split('-');
  const i = Number(id);
  switch (section) {
    case 'friend':
      return heading(cast[i]) + photo('images/' + (i+2) + '.webp') + `<p>${profiles[i]}</p><h3>${cast[i]}のグッズ</h3>` +
        shelf(item => item.friends.includes(i),i);
    case 'type': {
      const matches = collection.filter(item => item.type === i);
      const body = matches.length === 1
        ? product(collection.indexOf(matches[0]), 0)
        : heading(types[i]) + shelf(item => item.type === i);
      return body + '<div class="choices">' + link('all','すべてのグッズ') + '</div>';
    }
    case 'all': return heading('すべてのグッズ') + shelf(() => true);
    case 'item': return product(i, Number(v || 0));
    case 'cart': return cartView();
    case 'story': return heading('もふもふ惑星のおはなし') + photo('images/21.jpg','scene') +
      '<p>星のかけらが雨のように降る、ふしぎな「もふもふ惑星」。ある晩、ムムの耳に、小さなくしゃみが聞こえました。</p><p>「だれか、寒いのかな？」</p><p>5人はとっておきの雲を一枚、ふわりと広げました。みんなで飛び乗り、くしゃみの聞こえたほうへ。雲のすき間から見えてきたのは、青く光る地球でした。</p>' + link('archive','アニメのおしらせ');
    case 'archive': return heading('おしらせ一覧') + headlines.map((title,j) =>
      `<a class="row" href="#article-${j}"><img src="images/${22+j}.jpg" alt="">${title}</a>`).join('');
    case 'article': return heading(headlines[i]) + photo('images/' + (22+i) + '.jpg','scene') +
      '<p>' + articles[i][0] + '</p>' + link(articles[i][1],articles[i][2]);
    case 'download': return heading('かべがみプレゼント') +
      '<div class="shelf"><a download="もふもふ惑星-スマホ.jpg" href="images/wall-phone.jpg"><img src="images/mobile.webp" alt="">スマホ用を保存<br>1024 × 1536</a><a download="もふもふ惑星-パソコン.jpg" href="images/wall-sky.jpg"><img src="images/sky.webp" alt="">パソコン用を保存<br>1728 × 910</a></div><p class="note">画像が開いたら、長押しまたは右クリックで保存できます。</p>';
    case 'guide': return heading('グッズの楽しみ方') + '<p>好きな子を選ぶと、プロフィールとその子のグッズが見られます。気になったグッズはカートへ。種類と数を選んで、メモとして保存できます。</p>' + note + link('all','グッズをさがす');
    case 'privacy': return heading('プライバシーについて') + '<p>カートに入れたグッズの種類と数量は、お使いのブラウザに保存されます。外部には送信されません。カートの「削除」で消すことができます。</p><p>このサイトの表示には、ギットハブ・ページズとグーグルフォントを利用しています。ページや書体の読み込み時には、接続先に通信に必要な情報が送られます。</p>';
  }
}

let trail = [];
function show(path, replace = false) {
  if (!replace && path !== trail.at(-1)) trail.push(path);
  content.innerHTML = page(path);
  $('#back').hidden = trail.length < 2;
  $('.tools [data-cart]').hidden = path === 'cart';
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#detail-title').focus({preventScroll:true});
}
// Direct links to a portrait, collection or detail can also open in a new tab.
function openLinkedDetail() {
  const path = location.hash.slice(1);
  if (/^(friend-[0-4]|type-[0-4]|item-[0-8](-[0-2])?|article-[0-3]|cart|guide|privacy|story|archive|download|all)$/.test(path)) {
    show(path);
  }
}
openLinkedDetail();
window.addEventListener('hashchange', openLinkedDetail);
dialog.addEventListener('close', () => { trail = []; });
$('#close').onclick = () => dialog.close();
$('#back').onclick = () => { trail.pop(); show(trail.at(-1),true); };
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
document.addEventListener('click', e => {
  const a = e.target.closest('a') || e.target.closest('.product-card,.news-card')?.querySelector('a');
  if (!a || !a.hash || document.getElementById(a.hash.slice(1))) return;
  e.preventDefault();
  show(a.hash.slice(1));
});
content.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  const variant = form.elements.variant?.value || 0;
  const key = form.dataset.product + '.' + variant;
  if (cart[key] === 99) {
    form.nextElementSibling.textContent = '同じグッズは99点までカートに入れられます。';
    return;
  }
  cart[key] = (cart[key] || 0) + 1;
  syncCart();
  show('cart');
});
content.addEventListener('change', e => {
  if (e.target.name === 'variant' && trail.at(-1).startsWith('item-')) {
    trail[trail.length - 1] = 'item-' + e.target.form.dataset.product + '-' + e.target.value;
  }
  const key = e.target.dataset.count;
  if (!key) return;
  cart[key] = Number(e.target.value);
  syncCart();
  if (cart[key] === e.target.options.length && cart[key] < 99) e.target.add(new Option(cart[key]+1));
});
content.addEventListener('click', e => {
  const key = e.target.dataset.remove;
  if (key) {
    delete cart[key];
    syncCart();
    show('cart',true);
  }
  if (e.target.id === 'memo') {
    const lines = Object.entries(cart).map(([key,n]) => {
      const [id,v] = key.split('.');
      return collection[id].name + ' ' + collection[id].variations[v] + '　× ' + n;
    });
    const a = document.createElement('a');
    a.download = 'もふもふ惑星のお買い物メモ.txt';
    a.href = URL.createObjectURL(new Blob(['もふもふ惑星\n',lines.join('\n')], {type:'text/plain;charset=utf-8'}));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});
