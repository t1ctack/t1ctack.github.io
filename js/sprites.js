// Quadros de cada desenho dentro de assets/jogo-sprites.png (células de 64 px, 10 por linha).
export const SPR = {"boss":[0],"bullet":[1,2,3],"bullet_enemy":[4,5],"drop":[6],"enemy":[7],"enemy_a":[8,9,10],"enemy_d":[11,12,13],"enemy_s":[14,15,16],"enemy_w":[17,18,19],"enemy_shooter_a":[20,21,22,23],"enemy_shooter_d":[24,25,26,27],"enemy_shooter_s":[28,29,30,31],"enemy_shooter_w":[32,33,34,35],"enemy_shooter_parado_a":[36],"enemy_shooter_parado_d":[37],"enemy_shooter_parado_s":[38],"enemy_shooter_parado_w":[39],"energia":[40,41,42],"heart":[43],"hit":[44,45,46],"player":[47],"player_costa":[48],"player_direita":[49],"player_esquerda":[50],"player_andando_a":[51,52,53,54],"player_andando_d":[55,56,57,58],"player_andando_s":[59,60,61,62],"player_andando_w":[63,64,65,66],"player_atpd_a":[67],"player_atpd_d":[68],"player_atpd_s":[69],"player_atpd_w":[70],"player_wasd":[71,72,73,74]};
export const folha = new Image(); folha.src = 'assets/jogo-sprites.png';
export const chao = new Image(); chao.src = 'assets/jogo-chao.webp';
export function desenha(c, nome, q, x, y, t = 64, rot = 0) {
  const l = SPR[nome], i = l[Math.floor(q) % l.length];
  if (!folha.complete || !folha.naturalWidth) return;
  if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(folha, i % 10 * 64, Math.floor(i / 10) * 64, 64, 64, -t / 2, -t / 2, t, t); c.restore(); }
  else c.drawImage(folha, i % 10 * 64, Math.floor(i / 10) * 64, 64, 64, x - t / 2, y - t / 2, t, t);
}
