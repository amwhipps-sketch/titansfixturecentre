
import React, { useEffect, useState, useMemo } from 'react';
import Header from './components/Header';
import FixtureList from './components/FixtureList';
import EventModal from './components/EventModal';
import FeaturedMatch from './components/FeaturedMatch';
import CalendarGrid from './components/CalendarGrid';
import AdminPanel from './components/AdminPanel';
import { getFixtures, getAdminData } from './services/fixtureService';
import { Fixture, AdminStorage } from './types';
import { RefreshCw, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [adminData, setAdminData] = useState<AdminStorage>(getAdminData());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'fixtures' | 'results' | 'admin'>('fixtures');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [showWeekdays, setShowWeekdays] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<Fixture | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getFixtures();
      setFixtures(data);
    } catch (error) {
      console.error("Failed to fetch fixtures", error);
      setError("Unable to connect to the match schedule service.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleMonthChange = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'next') newDate.setMonth(prev.getMonth() + 1);
      else newDate.setMonth(prev.getMonth() - 1);
      return newDate;
    });
  };

  const { matchOnlyFixtures, upcomingFixtures, pastFixtures, nextDayFixtures } = useMemo(() => {
      const now = new Date();
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // Only items that are fixtures or tournaments (excluding pure Social/Training)
      const matches = fixtures.filter(f => {
          const competition = f.competition.toLowerCase();
          const isMatch = f.competition === 'Fixture' || 
                         competition.includes('league') || 
                         competition.includes('cup') || 
                         competition.includes('shield') || 
                         competition.includes('final') || 
                         competition.includes('tournament');
          
          return isMatch && 
                 !competition.includes('training') && 
                 competition !== 'social' && 
                 competition !== 'club event';
      });

      const upcoming = matches.filter(f => f.date >= todayStart && f.status !== 'completed');
      const past = matches.filter(f => f.date < todayStart || f.status === 'completed');

      upcoming.sort((a, b) => a.date.getTime() - b.date.getTime());
      past.sort((a, b) => b.date.getTime() - a.date.getTime());

      let nextDayMatches: Fixture[] = [];
      if (upcoming.length > 0) {
          const nextDate = upcoming[0].date;
          nextDayMatches = upcoming.filter(f => 
            f.date.getFullYear() === nextDate.getFullYear() &&
            f.date.getMonth() === nextDate.getMonth() &&
            f.date.getDate() === nextDate.getDate()
          );
      }

      return { matchOnlyFixtures: matches, upcomingFixtures: upcoming, pastFixtures: past, nextDayFixtures: nextDayMatches };
  }, [fixtures]);

  const displayedListFixtures = activeTab === 'fixtures' ? upcomingFixtures : pastFixtures;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-12" id="app">
        <Header 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          showWeekdays={showWeekdays}
          onShowWeekdaysChange={setShowWeekdays}
          currentDate={currentDate}
          onMonthChange={handleMonthChange}
          isLoading={isLoading}
        />

        {isLoading && (
            <div className="w-full h-96 flex items-center justify-center border border-theme-light rounded-2xl bg-theme-light/10">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-theme-gold border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-theme-muted text-sm font-bold uppercase tracking-wider">Loading Data...</p>
                </div>
            </div>
        )}

        {!isLoading && error && (
             <div className="w-full flex flex-col items-center justify-center border border-theme-light rounded-2xl bg-theme-light/10 text-center p-8">
                <div className="bg-red-500/10 text-red-500 p-4 rounded-full mb-4"><AlertCircle className="w-8 h-8" /></div>
                <h3 className="text-theme-text font-bold text-xl mb-2">Connection Issue</h3>
                <button onClick={fetchData} className="flex items-center gap-2 px-6 py-3 bg-theme-gold text-theme-base rounded-lg hover:bg-theme-gold-dim transition-all font-bold uppercase tracking-wider shadow-lg"><RefreshCw className="w-4 h-4" /> Retry</button>
            </div>
        )}

        {!isLoading && !error && (
            <div className="fade-in">
                {activeTab === 'admin' ? (
                  <AdminPanel adminData={adminData} fixtures={fixtures} onDataChange={setAdminData} onRefresh={fetchData} />
                ) : (
                  activeTab === 'fixtures' && viewMode === 'calendar' ? (
                      <CalendarGrid currentDate={currentDate} fixtures={matchOnlyFixtures} onEventClick={setSelectedEvent} showWeekdays={showWeekdays} />
                  ) : (
                      <>
                          {activeTab === 'fixtures' && nextDayFixtures.length > 0 && (
                              <FeaturedMatch fixtures={nextDayFixtures} onClick={setSelectedEvent} />
                          )}
                          <FixtureList fixtures={displayedListFixtures} onEventClick={setSelectedEvent} showResultsMode={activeTab === 'results'} />
                      </>
                  )
                )}
            </div>
        )}

        {selectedEvent && <EventModal fixture={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
};

export default App;
