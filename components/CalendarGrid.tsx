
import React from 'react';
import { Fixture } from '../types';
import { Trophy, CalendarDays, Swords } from 'lucide-react';
import { WEEKDAY_BG_IMAGE } from '../constants';

interface CalendarGridProps {
  currentDate: Date;
  fixtures: Fixture[];
  onEventClick: (fixture: Fixture) => void;
  showWeekdays: boolean;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({ currentDate, fixtures, onEventClick, showWeekdays }) => {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayStandard = new Date(year, month, 1).getDay();
  // Convert Sunday (0) -> 6, Monday (1) -> 0, etc.
  const firstDay = (firstDayStandard - 1 + 7) % 7;
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const today = new Date();

  const cells = [];
  
  // Prev Month Padding
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, prevMonthDays - i), isCurrent: false });
  }
  
  // Current Month
  for (let i = 1; i <= daysInMonth; i++) {
    cells.push({ date: new Date(year, month, i), isCurrent: true });
  }
  
  // Dynamic Next Month Padding
  const totalCellsSoFar = cells.length;
  const totalCellsNeeded = Math.ceil(totalCellsSoFar / 7) * 7;
  const remaining = totalCellsNeeded - totalCellsSoFar;
  
  for (let i = 1; i <= remaining; i++) {
    cells.push({ date: new Date(year, month + 1, i), isCurrent: false });
  }

  // Helper to determine special styling theme
  const getCompetitionTheme = (fixture: Fixture) => {
      const text = (fixture.competition + ' ' + (fixture.competitionTag || '')).toUpperCase();
      if (text.includes('SEMI-FINAL') || text.includes('SF') || text.includes('PLATE')) return 'silver';
      if (text.includes('QUARTER-FINAL') || text.includes('QF') || text.includes('SHIELD')) return 'bronze';
      if (text.includes('FINAL') || text.includes('CUP') || text.includes('TROPHY')) return 'gold';
      return null;
  };

  return (
    <div className="flex flex-col gap-4">
        <div className="w-full bg-theme-dark border border-theme-light rounded-2xl overflow-hidden shadow-2xl shadow-black relative min-h-[400px]">
            <div 
                className="absolute inset-0 z-0 opacity-30 pointer-events-none mix-blend-overlay"
                style={{
                    backgroundImage: `url("${WEEKDAY_BG_IMAGE}")`,
                    backgroundSize: '60%',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            />

            <div className={`grid border-b border-theme-light bg-theme-light/10 relative z-10 ${showWeekdays ? 'grid-cols-[0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_2.5fr_2.5fr]' : 'grid-cols-2'}`}>
                {showWeekdays && (
                    <>
                        <div className="py-2 text-center text-[10px] font-black text-theme-muted uppercase">M</div>
                        <div className="py-2 text-center text-[10px] font-black text-theme-muted uppercase">T</div>
                        <div className="py-2 text-center text-[10px] font-black text-theme-muted uppercase">W</div>
                        <div className="py-2 text-center text-[10px] font-black text-theme-muted uppercase">T</div>
                        <div className="py-2 text-center text-[10px] font-black text-theme-muted uppercase">F</div>
                    </>
                )}
                <div className="py-2 sm:py-3 text-center text-xs sm:text-sm font-black text-theme-gold uppercase tracking-[0.2em]">Saturday</div>
                <div className="py-2 sm:py-3 text-center text-xs sm:text-sm font-black text-theme-gold uppercase tracking-[0.2em]">Sunday</div>
            </div>

            <div className={`grid bg-transparent relative z-10 ${showWeekdays ? 'grid-cols-[0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_2.5fr_2.5fr]' : 'grid-cols-2'}`}>
                {cells.map((cell, idx) => {
                    const isNextMonth = !cell.isCurrent && cell.date.getDate() < 15;
                    const dayOfWeek = (cell.date.getDay() + 6) % 7;
                    const isWeekend = dayOfWeek >= 5;

                    if (!showWeekdays && !isWeekend) return null;

                    if (isNextMonth) {
                         return (
                            <div 
                                key={idx} 
                                className={`
                                    min-h-[60px] sm:min-h-[90px] border-b border-r border-theme-light/10 p-1 sm:p-2 relative
                                    ${isWeekend && showWeekdays ? 'bg-theme-base/30' : 'bg-transparent'}
                                `}
                            ></div>
                         );
                    }

                    const isToday = cell.date.toDateString() === today.toDateString();
                    const daysEvents = fixtures.filter(e => {
                        const eDate = new Date(e.date);
                        return eDate.getDate() === cell.date.getDate() &&
                               eDate.getMonth() === cell.date.getMonth() &&
                               eDate.getFullYear() === cell.date.getFullYear();
                    });

                    return (
                        <div 
                            key={idx} 
                            className={`
                                min-h-[60px] sm:min-h-[90px] border-b border-r border-theme-light/30 p-1 sm:p-2 transition-colors relative group min-w-0 flex flex-col
                                ${!cell.isCurrent ? 'opacity-30' : ''}
                                ${isWeekend ? (showWeekdays ? 'bg-theme-base' : 'bg-theme-base/75') : 'bg-transparent'}
                                ${!isWeekend && showWeekdays ? 'hover:bg-theme-light/10' : ''}
                            `}
                        >
                            <div className="flex justify-between items-start mb-1">
                                <span className={`
                                    w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-bold
                                    ${isToday ? 'bg-theme-gold text-theme-base shadow-[0_0_10px_rgba(255,209,2,0.4)]' : 'text-theme-muted group-hover:text-theme-text'}
                                `}>
                                    {cell.date.getDate()}
                                </span>
                            </div>

                            <div className="flex-grow flex flex-col gap-1 sm:gap-1.5 overflow-hidden">
                                {daysEvents.map(event => {
                                    const timeStr = new Date(event.date).toLocaleTimeString('en-GB', {hour: '2-digit', minute:'2-digit'});
                                    const displayTime = timeStr === '00:00' ? 'TBC' : timeStr;
                                    const isCompleted = event.status === 'completed';
                                    const hasOpponent = !!event.opponent;
                                    const titansName = event.teamName;
                                    const topTeam = event.isHome ? titansName : event.opponent;
                                    const bottomTeam = event.isHome ? event.opponent : titansName;
                                    const isTopTitans = event.isHome;
                                    const isBottomTitans = !event.isHome;
                                    
                                    const isDerby = event.opponent.toLowerCase().includes('titan');
                                    const isTraining = event.competition.toLowerCase().includes('training');
                                    const isTournament = event.competition.toLowerCase().includes('tournament');

                                    const theme = getCompetitionTheme(event);
                                    const isSpecialCompetition = !!theme && !isCompleted;

                                    let cardBgClass = isWeekend ? 'bg-white/5 hover:bg-white/10' : 'hover:bg-theme-gold/20';
                                    let barBgClass = isCompleted ? 'bg-transparent' : 'bg-theme-gold'; 
                                    
                                    let cardShadowClass = '';
                                    let badgeClass = 'bg-theme-light text-theme-gold border-theme-gold/30';
                                    let timeColorClass = isCompleted ? 'text-theme-muted' : 'text-white';
                                    let titansColorClass = 'text-theme-gold';
                                    let opponentColorClass = isCompleted ? 'text-theme-muted' : 'text-white';
                                    
                                    let haBadgeHomeClass = 'bg-gradient-to-r from-[#FFD102] to-[#26241E] text-white';
                                    let haBadgeAwayClass = 'bg-gradient-to-r from-[#f5abb9] to-[#5bcffa] text-white';
                                    const derbyBadgeClass = 'bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 text-white shadow-[0_0_8px_rgba(236,72,153,0.5)] animate-pulse';

                                    if (event.isHome && !isSpecialCompetition && !isCompleted && isWeekend && !isDerby && !isTraining && !isTournament) {
                                        barBgClass = 'bg-gradient-to-b from-[#FFD102] to-[#26241E]';
                                    }

                                    if (!event.isHome && !isSpecialCompetition && !isCompleted && isWeekend && !isDerby && !isTraining && !isTournament) {
                                        barBgClass = 'bg-gradient-to-b from-[#f5abb9] to-[#5bcffa]';
                                    }

                                    if (isTraining && isWeekend) {
                                        cardBgClass = 'bg-gradient-to-r from-slate-700 to-slate-800';
                                        barBgClass = 'bg-slate-500';
                                        titansColorClass = 'text-slate-200';
                                        timeColorClass = 'text-slate-300';
                                        badgeClass = 'bg-slate-600 text-slate-200 border-slate-500';
                                    }

                                    if (isTournament && isWeekend && !isCompleted) {
                                        cardBgClass = 'bg-indigo-600/15'; // Match list row tint
                                        barBgClass = 'bg-indigo-600'; // Match tag
                                        titansColorClass = 'text-white';
                                        timeColorClass = 'text-white font-bold';
                                        badgeClass = 'bg-indigo-600 text-white border-indigo-400';
                                    }

                                    if (isCompleted && event.result) {
                                        if (event.result === 'W') barBgClass = 'bg-green-500';
                                        else if (event.result === 'L') barBgClass = 'bg-red-500';
                                        else barBgClass = 'bg-blue-500';
                                    }

                                    if (isSpecialCompetition && isWeekend) {
                                        if (theme === 'gold') {
                                            cardBgClass = 'bg-yellow-500/15';
                                            barBgClass = 'bg-yellow-500';
                                            timeColorClass = 'text-yellow-400 font-bold';
                                            titansColorClass = 'text-yellow-400';
                                            badgeClass = 'bg-yellow-500 text-yellow-950 border-yellow-400';
                                        } else if (theme === 'silver') {
                                            cardBgClass = 'bg-slate-300/15';
                                            barBgClass = 'bg-slate-300';
                                            timeColorClass = 'text-slate-300 font-bold';
                                            titansColorClass = 'text-slate-300';
                                            badgeClass = 'bg-slate-300 text-slate-900 border-slate-200';
                                        } else if (theme === 'bronze') {
                                            cardBgClass = 'bg-[#cd7f32]/15';
                                            barBgClass = 'bg-[#cd7f32]';
                                            timeColorClass = 'text-[#cd7f32] font-bold';
                                            titansColorClass = 'text-[#ffc490]';
                                            badgeClass = 'bg-[#cd7f32] text-white border-[#e09f70]';
                                        }
                                    }

                                    if (isDerby && isWeekend && !isCompleted && !theme) {
                                        cardBgClass = 'bg-purple-950/20';
                                        barBgClass = 'bg-purple-500';
                                    }

                                    const getTeamStyle = (isTitans: boolean) => {
                                        if (isTournament && !isCompleted) return 'text-white font-black';
                                        if (isDerby && !isCompleted) return 'text-white font-black';
                                        if (isTraining) return 'text-slate-100 font-bold';
                                        if (isTitans) return titansColorClass;
                                        return isCompleted ? 'text-theme-muted' : 'text-white';
                                    };

                                    return (
                                        <button 
                                            key={event.id}
                                            onClick={(e) => { e.stopPropagation(); onEventClick(event); }}
                                            className={`
                                                w-full rounded-md transition-all relative overflow-hidden
                                                ${!isWeekend ? 'p-1 hover:bg-theme-gold/20 flex items-center justify-center' : 'text-left pl-2 p-1.5 sm:p-2'}
                                                ${isWeekend ? cardBgClass : ''}
                                                ${isCompleted ? 'opacity-60 hover:opacity-100' : 'hover:translate-x-1 hover:shadow-lg'}
                                                ${isWeekend ? cardShadowClass : ''}
                                            `}
                                        >
                                            {isWeekend && (
                                                <div className={`absolute left-0 top-0 bottom-0 w-1 ${barBgClass}`}></div>
                                            )}

                                            {!isWeekend && (
                                                <div className="block sm:hidden w-1.5 h-1.5 bg-theme-gold rounded-full shadow-[0_0_4px_rgba(255,209,2,0.6)] flex-shrink-0"></div>
                                            )}

                                            {isWeekend && (
                                                <div className="flex flex-col gap-1 relative z-10 w-full">
                                                    <div className="flex items-center gap-1.5 opacity-90 flex-wrap relative z-10">
                                                        {hasOpponent && !isTraining && !isTournament && (
                                                            <span className={`
                                                                rounded-[2px] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider leading-none min-w-[12px] text-center shadow-sm
                                                                ${isDerby ? derbyBadgeClass : (event.isHome ? haBadgeHomeClass : haBadgeAwayClass)}
                                                            `}>
                                                                {isDerby ? 'DERBY' : (event.isHome ? 'H' : 'A')}
                                                            </span>
                                                        )}
                                                        {isTournament && (
                                                            <span className="text-white bg-indigo-600 px-1 rounded flex items-center gap-1">
                                                                <Swords size={8} />
                                                                <span className="text-[8px] font-black uppercase">Tournament</span>
                                                            </span>
                                                        )}
                                                        <span className={`text-[9px] font-sans whitespace-nowrap ${timeColorClass}`}>
                                                            {displayTime}
                                                        </span>
                                                        {event.competitionTag && (
                                                            <span className={`ml-auto rounded-[2px] px-1 py-[1px] text-[8px] font-black uppercase border flex items-center gap-1 shadow-sm ${badgeClass}`}>
                                                                {isSpecialCompetition && <Trophy size={8} />}
                                                                {event.competitionTag}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col leading-tight min-w-0 flex-grow">
                                                        {hasOpponent && !isTraining ? (
                                                            <>
                                                                <span className={`text-xs sm:text-sm font-black uppercase truncate font-sans ${getTeamStyle(isTopTitans)}`}>
                                                                    {topTeam}
                                                                </span>
                                                                <span className={`text-xs sm:text-sm font-black uppercase truncate font-sans ${getTeamStyle(isBottomTitans)}`}>
                                                                    {bottomTeam}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <span className={`text-xs sm:text-sm font-black uppercase truncate font-sans ${getTeamStyle(true)}`}>
                                                                {event.teamName}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
  );
};

export default CalendarGrid;
