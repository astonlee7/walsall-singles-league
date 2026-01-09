
async function loadData() {
  const res = await fetch('./data.json', { cache: 'no-store' });
  return await res.json();
}
function fmtDate(iso){
  try{
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString(undefined, { weekday:'short', year:'numeric', month:'short', day:'numeric' });
  }catch(e){ return iso; }
}
function computeTable(division){
  const players = (division.teams||[]).map(p => ({...p, P:0,W:0,D:0,L:0,F:0,A:0,Pts:0}));
  const rules = division.rules || { winPoints:2, drawPoints:1, lossPoints:0 };
  for(const round of (division.fixtures || [])){
    for(const m of (round.matches || [])){
      if(m.homeScore === null || m.awayScore === null) continue;
      const h = players.find(t => t.id === m.home);
      const a = players.find(t => t.id === m.away);
      if(!h || !a) continue;
      h.P++; a.P++;
      h.F += m.homeScore; h.A += m.awayScore;
      a.F += m.awayScore; a.A += m.homeScore;
      if(m.homeScore > m.awayScore){
        h.W++; a.L++;
        h.Pts += rules.winPoints ?? 2;
        a.Pts += rules.lossPoints ?? 0;
      }else if(m.homeScore < m.awayScore){
        a.W++; h.L++;
        a.Pts += rules.winPoints ?? 2;
        h.Pts += rules.lossPoints ?? 0;
      }else{
        h.D++; a.D++;
        h.Pts += rules.drawPoints ?? 1;
        a.Pts += rules.drawPoints ?? 1;
      }
    }
  }
  players.sort((x,y) => (y.Pts-x.Pts) || ((y.F-y.A)-(x.F-x.A)) || (y.F-x.F) || x.name.localeCompare(y.name));
  return players;
}
