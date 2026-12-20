(() => {
 'use strict';
 const data = window.TEAM_DATA;
 const rawColumns = [
  ['PTS','Points'],['FGM','Field goals made'],['FGA','Field goals attempted'],['FTM','Free throws made'],['FTA','Free throws attempted'],['OREB','Offensive rebounds'],['DREB','Defensive rebounds'],['STL','Steals'],['BLK','Blocks'],['TOV','Turnovers'],['PF','Personal fouls']
 ];
 const columns = [
  ['PTS','Points'],['FG','Field goals made / attempted'],['FT','Free throws made / attempted'],['OREB','Offensive rebounds'],['DREB','Defensive rebounds'],['STL','Steals'],['BLK','Blocks'],['TOV','Turnovers'],['PF','Personal fouls']
 ];
 function viewCell(cells,key){
  if(key!=='FG'&&key!=='FT')return cells[key];
  const made=cells[key+'M'],attempted=cells[key+'A'];
  if(made.value===null&&attempted.value===null)return {value:null,partial:false};
  const partial=made.partial||attempted.partial||made.value===null||attempted.value===null;
  return {value:made.value,partial,text:(made.value??'—')+'/'+(attempted.value??'—')+(partial?'*':'')};
 }
 const $ = id => document.getElementById(id);
 const recorded = v => Number.isInteger(v) && v >= 0;
 const weeks = [...data.weeks].sort((a,b) => a.number-b.number);
 const hasStats = week => data.players.some(name => rawColumns.some(([key]) => recorded(week.stats[name]?.[key])));
 const latestWeek = weeks.filter(hasStats).at(-1) || weeks.at(-1);
 let mode = latestWeek ? 'weekly' : 'season', weekNumber = latestWeek?.number, sortKey = 'PTS', sortDirection = -1;
 const weekLabel = week => week ? week.label + (week.opponent ? ' ('+week.opponent+')' : '') : 'Select week';
 // A missing weekly cell stays unknown. A season cell sums only supplied values
 // and is marked partial when any recorded week lacks that player's category.
 function aggregate(selectedWeeks, player, key) {
  const active = selectedWeeks.filter(hasStats);
  const values = active.map(w => w.stats[player]?.[key]);
  const known = values.filter(recorded);
  return { value: known.length ? known.reduce((a,b) => a+b,0) : null, partial: known.length > 0 && known.length < active.length };
 }
 function combine(cells) {
  const known = cells.filter(c => c.value !== null);
  return {value: known.length ? known.reduce((a,c) => a+c.value,0) : null, partial: known.length > 0 && (known.length < cells.length || known.some(c=>c.partial))};
 }
 const display = cell => cell.text ?? (cell.value === null ? '—' : String(cell.value) + (cell.partial ? '*' : ''));
 function cellElement(tag, cell, key) {
  const el = document.createElement(tag);
  if (cell.text && (key === 'FG' || key === 'FT')) {
   const [made, attempted] = cell.text.split('/');
   const slash = document.createElement('span');
   slash.className = 'ratio-slash';
   slash.textContent = '/';
   el.append(made, slash, attempted);
  } else {
   el.textContent = display(cell);
  }
  if (cell.value === null && !cell.text) el.classList.add('missing');
  if (key === 'PTS' && cell.value !== null) el.classList.add('points');
  if (cell.partial) el.title = 'Partial total: some weekly values have not been recorded.';
  return el;
 }
 function selection() {return mode === 'season' ? weeks : weeks.filter(w=>w.number === weekNumber);}
 function rows() {
  return data.players.map((name,index) => ({name,index,cells:Object.fromEntries(rawColumns.map(([key])=>[key,aggregate(selection(),name,key)]))}));
 }
 function totals(rs) {return Object.fromEntries(rawColumns.map(([key])=>[key,combine(rs.map(r=>r.cells[key]))]));}
 function header() {
  const tr = $('table-head');tr.replaceChildren();
  [['Player','Player'],...columns].forEach(([key,label])=>{
   const th=document.createElement('th');th.scope='col';
   if(sortKey===key&&sortDirection)th.setAttribute('aria-sort',sortDirection===1?'ascending':'descending');
   const button=document.createElement('button');button.type='button';button.title=label+' — sort';button.setAttribute('aria-label','Sort by '+label);
   button.textContent=key==='Player'?'PLAYER':key;
   if(sortKey===key&&sortDirection){const mark=document.createElement('span');mark.className='sort-indicator';mark.textContent=sortDirection===1?'▴':'▾';mark.setAttribute('aria-hidden','true');button.append(mark);}
   button.onclick=()=>{if(sortKey===key)sortDirection=sortDirection===1?-1:sortDirection===-1?0:1;else{sortKey=key;sortDirection=key==='Player'?1:-1;}render();};
   th.append(button);tr.append(th);
  });
 }
 function render() {
  header();
  const selected = selection();const week = selected[0];const rs=rows();const total=totals(rs);
  const visible=[...rs];
  const periodLabel=mode==='season'?data.season+' season totals':weekLabel(week)+' player stats';
  if(sortDirection)visible.sort((a,b)=>{
   if(sortKey==='Player')return sortDirection*a.name.localeCompare(b.name);
   const av=viewCell(a.cells,sortKey).value,bv=viewCell(b.cells,sortKey).value;
   if(av===null)return bv===null?a.index-b.index:1;if(bv===null)return -1;
   return sortDirection*(av-bv)||a.index-b.index;
  });
  $('season').setAttribute('aria-pressed',String(mode==='season'));$('weekly').setAttribute('aria-pressed',String(mode==='weekly'));$('week-control').hidden=false;
  $('week-select').disabled=mode==='season';
  const count=selected.filter(hasStats).length;
  const currentWeek=weeks.find(w=>w.number===weekNumber);
  const pickerLabel=mode==='season'?`${count} ${count===1?'Game':'Games'}`:weekLabel(currentWeek);
  $('week-label').textContent=pickerLabel;
  $('week-select').setAttribute('aria-label',mode==='season'?pickerLabel:'Select week: '+pickerLabel);
  [...$('week-options').children].forEach(option=>option.setAttribute('aria-selected',String(Number(option.dataset.week)===weekNumber)));
  $('empty-note').hidden=count>0;
  $('empty-note').querySelector('p').textContent=count ? '' : (mode==='season'?'Ready for the first stat lines. Weeks 1 and 2 are set up. Stats and team totals will appear as weekly data is added.':`No stats entered for ${week?.label || 'this week'} yet. Unentered values are shown as blanks.`);
  $('table-caption').textContent=periodLabel+'; combined weekly statistics';
  const body=$('table-body');body.replaceChildren();
  visible.forEach(row=>{const tr=document.createElement('tr');const th=document.createElement('th');th.scope='row';th.textContent=row.name;tr.append(th);columns.forEach(([key])=>tr.append(cellElement('td',viewCell(row.cells,key),key)));body.append(tr);});
  const foot=$('table-foot');foot.replaceChildren();const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent='TEAM TOTALS';tr.append(th);columns.forEach(([key])=>tr.append(cellElement('td',viewCell(total,key),key)));foot.append(tr);
  $('row-count').textContent=`${rs.length} players`;
  $('announcement').textContent=`${periodLabel}. ${mode==='season'?pickerLabel+' played. ':''}${visible.length} players shown.`;
 }
 function closeMenu(restoreFocus=false){
  $('week-options').hidden=true;$('week-select').setAttribute('aria-expanded','false');
  if(restoreFocus)$('week-select').focus();
 }
 function openMenu(edge){
  if($('week-select').disabled)return;
  $('week-options').hidden=false;$('week-select').setAttribute('aria-expanded','true');
  const options=[...$('week-options').children];
  const active=options.find(o=>Number(o.dataset.week)===weekNumber);
  (edge==='first'?options[0]:edge==='last'?options.at(-1):active||options[0])?.focus();
 }
 function showWeek(number){mode='weekly';weekNumber=number;closeMenu();render();}
 $('season').onclick=()=>{closeMenu();mode='season';render();};$('weekly').onclick=()=>showWeek(weekNumber);
 $('week-select').onclick=()=>{$('week-options').hidden?openMenu():closeMenu(true);};
 $('week-select').onkeydown=event=>{
  if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
   event.preventDefault();openMenu(event.key==='Home'?'first':event.key==='End'?'last':undefined);
  }else if(event.key==='Escape'){event.preventDefault();closeMenu(true);}
 };
 weeks.forEach(w=>{
  const option=document.createElement('button');option.type='button';option.setAttribute('role','option');option.tabIndex=-1;
  option.dataset.week=String(w.number);option.textContent=weekLabel(w);
  option.onclick=()=>{showWeek(w.number);$('week-select').focus();};
  option.onkeydown=event=>{
   const options=[...$('week-options').children],index=options.indexOf(option);
   if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
    event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?options.length-1:(index+(event.key==='ArrowDown'?1:-1)+options.length)%options.length;options[next]?.focus();
   }else if(event.key==='Escape'){event.preventDefault();closeMenu(true);}
  };
  $('week-options').append(option);
 });
 document.addEventListener('click',event=>{if(!$('week-control').contains(event.target))closeMenu();});
 document.addEventListener('focusin',event=>{if(!$('week-control').contains(event.target))closeMenu();});
 columns.forEach(([key,label])=>{const group=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=label;group.append(dt,dd);$('stat-key').append(group);});
 $('export').onclick=()=>{
  const csvEscape=v=>'"'+String(v).replaceAll('"','""')+'"';
  const out=[['Period','Player',...columns.map(([key])=>key)]];
  const selectedLabel=mode==='season'?'Season totals':weekLabel(selection()[0]);
  rows().forEach(r=>out.push([selectedLabel,r.name,...columns.map(([key])=>viewCell(r.cells,key).value===null&&!viewCell(r.cells,key).text?'':display(viewCell(r.cells,key)))]));
  const total=totals(rows());out.push([selectedLabel,'Team totals',...columns.map(([key])=>viewCell(total,key).value===null&&!viewCell(total,key).text?'':display(viewCell(total,key)))]);
  const blob=new Blob(['\uFEFF'+out.map(r=>r.map(csvEscape).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=`northborough-grade6b-2026-2027-${mode==='season'?'season':'week-'+weekNumber}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 render();
})();
