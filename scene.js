// トップの絵：出発時刻を変えると、歩く人と雨雲のぶつかり方が変わる。
// 距離は家を0・駅を1とする。人は30分で0から1へ歩き、雨雲は駅の側から家の側へ流れる。
{
  const TRIP = 30;
  const CLOUD_SPEED = 0.045; // 1分に進む割合
  const CLOUD_HALF = 0.24; // 雨が降っている幅の半分
  const X0 = 235;
  const X1 = 655;
  const $ = (id) => document.getElementById(id);

  const roadX = (p) => X0 + (X1 - X0) * p;
  const roadY = (x) => 345 - 20 * Math.sin(((x - X0) / (X1 - X0)) * Math.PI * 1.5);
  const line = (from, to, step = 10) => {
    let d = '';
    for (let x = from; x < to; x += step) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${roadY(x).toFixed(1)}`;
    return `${d}L${to.toFixed(1)} ${roadY(to).toFixed(1)}`;
  };

  /** dep 分後に出発したとき、雨の中にいる時間帯（今からの分）。降られなければ null */
  const meet = (dep) => {
    const closing = 1 / TRIP + CLOUD_SPEED;
    const start = Math.max(dep, (1 - CLOUD_HALF + dep / TRIP) / closing);
    const end = Math.min(dep + TRIP, (1 + CLOUD_HALF + dep / TRIP) / closing);
    return end - start > 0.5 ? { start, end } : null;
  };

  const ground = line(-900, 1800, 15);
  $('ground').setAttribute('d', `${ground}V420H-900Z`);
  $('road').setAttribute('d', line(X0, X1));
  $('home').setAttribute('transform', `translate(${X0 - 42} ${roadY(X0 - 42) + 4})`);
  $('station').setAttribute('transform', `translate(${X1 + 56} ${roadY(X1 + 56) + 4})`);
  let drops = '';
  for (let i = 0; i < 34; i++) {
    const x = -124 + ((i * 47) % 250);
    const y = 94 + ((i * 61) % 90);
    drops += `M${x} ${y}l-5 17`;
  }
  $('drops').setAttribute('d', drops);

  const show = (dep) => {
    const wet = meet(dep);
    const t = wet ? (wet.start + wet.end) / 2 : dep + TRIP / 2;
    const px = roadX((t - dep) / TRIP);
    const cx = roadX(1 - CLOUD_SPEED * t);
    $('walker').style.transform = `translate(${px}px, ${roadY(px) - 4}px) scale(.9)`;
    $('cloud').style.transform = `translate(${cx}px, 130px)`;
    $('brolly').style.opacity = wet ? 1 : 0;
    $('sun').style.opacity = wet ? 0 : 1;
    $('wet').style.opacity = wet ? 1 : 0;
    if (wet) $('wet').setAttribute('d', line(roadX((wet.start - dep) / TRIP), roadX((wet.end - dep) / TRIP)));

    const when = dep === 0 ? '今すぐ出ると' : `${dep}分後に出ると`;
    const after = wet ? Math.round(wet.start - dep) : 0;
    const small = document.createElement('small');
    small.textContent = !wet
      ? '雨雲が道を通りすぎたあとです'
      : after < 1
        ? '出発したときにはもう降っています'
        : `出発して${after}分後に雨雲とぶつかります`;
    $('result').replaceChildren(
      wet ? `${when}、雨の中を${Math.round(wet.end - wet.start)}分` : `${when}、濡れずに着く`,
      small,
    );
  };

  $('opts').insertAdjacentHTML(
    'beforeend',
    [0, 10, 20, 30, 40]
      .map((dep) => {
        const wet = meet(dep);
        const label = wet ? `雨 ${Math.round(wet.end - wet.start)}分` : '濡れない';
        return `<label class="opt${wet ? '' : ' dry'}"><input type="radio" name="dep" value="${dep}"${dep ? '' : ' checked'}><span>${dep ? `${dep}分後` : '今'}<b>${label}</b></span></label>`;
      })
      .join(''),
  );
  $('opts').addEventListener('change', (e) => show(Number(e.target.value)));
  const checked = document.querySelector('input[name=dep]:checked');
  show(checked ? Number(checked.value) : 0);

  // アプリ画面のイメージのグラフ（mm/h）
  const rain = [0, 0, 0, 0, 0, 0, 0, 0, 2.4, 2.4, 2.8, 2.8, 3, 3, 2.6, 1.8, 0.8, 0, 0, 0, 0, 0, 0, 0, 0];
  $('bars').innerHTML = rain.map((v) => `<i${v ? ` class="w" style="height:${(v / 3.4) * 100}%"` : ''}></i>`).join('');
}
