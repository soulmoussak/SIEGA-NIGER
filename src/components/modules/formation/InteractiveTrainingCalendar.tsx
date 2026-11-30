// Composant de Calendrier Interactif des Sessions de Formation Continue (SIGEA Niger)
// Visualisation mensuelle et agenda des sessions DFPC avec filtres, sélection de jour et inscription directe

import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  UserCheck,
  CheckCircle2,
  FileCheck2,
  BookOpen,
  Filter,
  Users,
  Sparkles,
  Info,
  CalendarDays,
  ListFilter,
  Check,
  X
} from 'lucide-react';
import { 
  TrainingSession, 
  TrainingCategory, 
  StaffTrainingProfile 
} from '../../../types/formationContinue';
import { SIGEAUser } from '../../../types/sigea';
import { useSahelianTheme } from '../../../context/ThemeContext';

interface InteractiveTrainingCalendarProps {
  sessions: TrainingSession[];
  profile: StaffTrainingProfile | null;
  currentUser: SIGEAUser;
  onSelectSession: (session: TrainingSession) => void;
  onEnrollSession: (session: TrainingSession) => void;
}

const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const WEEKDAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const InteractiveTrainingCalendar: React.FC<InteractiveTrainingCalendarProps> = ({
  sessions,
  profile,
  currentUser,
  onSelectSession,
  onEnrollSession
}) => {
  const { theme } = useSahelianTheme();

  // Date actuelle de navigation (par défaut octobre 2026 pour correspondre aux données républicaines)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(9); // 0-indexed: 9 = Octobre 2026
  const [selectedDateStr, setSelectedDateStr] = useState<string>('2026-10-15');
  const [viewMode, setViewMode] = useState<'CALENDAR' | 'AGENDA'>('CALENDAR');

  // Filtres du calendrier
  const [selectedCategory, setSelectedCategory] = useState<string>('TOUS');
  const [selectedFormat, setSelectedFormat] = useState<string>('TOUS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUS');
  const [onlyMyEnrollments, setOnlyMyEnrollments] = useState(false);

  // Navigation mensuelle
  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const goToToday = () => {
    // Ancrer à octobre 2026 (rentrée scolaire DFPC)
    setCurrentYear(2026);
    setCurrentMonth(9);
    setSelectedDateStr('2026-10-15');
  };

  // Filtrage des sessions selon les critères actifs
  const filteredSessions = useMemo(() => {
    return sessions.filter(session => {
      if (selectedCategory !== 'TOUS' && session.categorie !== selectedCategory) {
        return false;
      }
      if (selectedFormat !== 'TOUS' && session.format !== selectedFormat) {
        return false;
      }
      if (selectedRegion !== 'TOUS' && session.region !== selectedRegion) {
        return false;
      }
      if (onlyMyEnrollments && profile) {
        const isUserEnrolled = profile.inscriptions.some(
          i => i.sessionId === session.id && i.statut !== 'ANNULE'
        );
        if (!isUserEnrolled) return false;
      }
      return true;
    });
  }, [sessions, selectedCategory, selectedFormat, selectedRegion, onlyMyEnrollments, profile]);

  // Génération de la matrice des jours du mois
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
    const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);

    // En JS : 0 = Dimanche, 1 = Lundi, etc. On veut 0 = Lundi, 6 = Dimanche
    const startDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
    const totalDaysInMonth = lastDayOfMonth.getDate();

    // Jours du mois précédent pour compléter la première semaine
    const prevMonthLastDay = new Date(currentYear, currentMonth, 0).getDate();
    const days: {
      dayNumber: number;
      dateString: string;
      isCurrentMonth: boolean;
      sessionsOnThisDay: TrainingSession[];
    }[] = [];

    // Jours précédents
    for (let i = startDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      const monthStr = String(prevMonth + 1).padStart(2, '0');
      const dayStr = String(dayNum).padStart(2, '0');
      const dateString = `${prevYear}-${monthStr}-${dayStr}`;

      const sessionsOnThisDay = filteredSessions.filter(s => {
        return dateString >= s.dateDebut && dateString <= s.dateFin;
      });

      days.push({
        dayNumber: dayNum,
        dateString,
        isCurrentMonth: false,
        sessionsOnThisDay
      });
    }

    // Jours du mois courant
    for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
      const monthStr = String(currentMonth + 1).padStart(2, '0');
      const dayStr = String(dayNum).padStart(2, '0');
      const dateString = `${currentYear}-${monthStr}-${dayStr}`;

      const sessionsOnThisDay = filteredSessions.filter(s => {
        return dateString >= s.dateDebut && dateString <= s.dateFin;
      });

      days.push({
        dayNumber: dayNum,
        dateString,
        isCurrentMonth: true,
        sessionsOnThisDay
      });
    }

    // Jours du mois suivant pour compléter la dernière semaine (42 cases max = 6 semaines)
    const remainingSlots = 42 - days.length;
    for (let dayNum = 1; dayNum <= remainingSlots; dayNum++) {
      const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1;
      const nextYear = currentMonth === 11 ? currentYear + 1 : currentYear;
      const monthStr = String(nextMonth + 1).padStart(2, '0');
      const dayStr = String(dayNum).padStart(2, '0');
      const dateString = `${nextYear}-${monthStr}-${dayStr}`;

      const sessionsOnThisDay = filteredSessions.filter(s => {
        return dateString >= s.dateDebut && dateString <= s.dateFin;
      });

      days.push({
        dayNumber: dayNum,
        dateString,
        isCurrentMonth: false,
        sessionsOnThisDay
      });
    }

    return days;
  }, [currentYear, currentMonth, filteredSessions]);

  // Sessions programmées sur la date sélectionnée
  const sessionsOnSelectedDate = useMemo(() => {
    return filteredSessions.filter(s => {
      return selectedDateStr >= s.dateDebut && selectedDateStr <= s.dateFin;
    });
  }, [selectedDateStr, filteredSessions]);

  // Code couleur thématique DFPC
  const getCategoryTheme = (cat: TrainingCategory) => {
    switch (cat) {
      case 'PEDAGOGIE_DISCIPLINAIRE':
        return {
          bg: 'bg-emerald-100 text-emerald-950 border-emerald-300',
          dot: 'bg-emerald-600',
          label: 'Didactique'
        };
      case 'NUMERIQUE_EDUCATIF_TICE':
        return {
          bg: 'bg-sky-100 text-sky-950 border-sky-300',
          dot: 'bg-sky-600',
          label: 'TICE'
        };
      case 'LANGUES_NATIONALES':
        return {
          bg: 'bg-purple-100 text-purple-950 border-purple-300',
          dot: 'bg-purple-600',
          label: 'Langues 2P'
        };
      case 'GESTION_ADMIN_LOLF':
        return {
          bg: 'bg-amber-100 text-amber-950 border-amber-300',
          dot: 'bg-amber-600',
          label: 'LOLF & Admin'
        };
      case 'LEADERSHIP_ETABLISSEMENT':
        return {
          bg: 'bg-teal-100 text-teal-950 border-teal-300',
          dot: 'bg-teal-600',
          label: 'Leadership'
        };
      case 'INCLUSION_URGENCES':
        return {
          bg: 'bg-rose-100 text-rose-950 border-rose-300',
          dot: 'bg-rose-600',
          label: 'Urgences'
        };
      default:
        return {
          bg: 'bg-slate-100 text-slate-800 border-slate-300',
          dot: 'bg-slate-600',
          label: cat
        };
    }
  };

  // Formatage de date convivial
  const formatFriendlyDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    return `${day} ${MONTH_NAMES[month]} ${year}`;
  };

  return (
    <div className="space-y-5">
      {/* 1. BARRE DE COMMANDE & FILTRES DU CALENDRIER */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Navigation Mensuelle */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-0.5">
              <button
                type="button"
                onClick={goToPreviousMonth}
                title="Mois précédent"
                className="p-1.5 rounded-md hover:bg-white text-slate-700 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-black text-slate-900 px-3 min-w-[140px] text-center select-none">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <button
                type="button"
                onClick={goToNextMonth}
                title="Mois suivant"
                className="p-1.5 rounded-md hover:bg-white text-slate-700 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={goToToday}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Rentrée Oct. 2026
            </button>

            {/* Sélecteur direct de mois */}
            <select
              value={currentMonth}
              onChange={(e) => setCurrentMonth(parseInt(e.target.value, 10))}
              className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white text-slate-700 font-medium focus:outline-none"
            >
              {MONTH_NAMES.map((m, idx) => (
                <option key={idx} value={idx}>{m}</option>
              ))}
            </select>
          </div>

          {/* Commutateur de Mode de Vue (Calendrier / Agenda) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('CALENDAR')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'CALENDAR'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span>Grille Mensuelle</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('AGENDA')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'AGENDA'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ListFilter className="w-3.5 h-3.5" />
                <span>Vue Agenda ({filteredSessions.length})</span>
              </button>
            </div>

            {/* Filtre "Mes Inscriptions" */}
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none px-2.5 py-1.5 bg-amber-50/70 border border-amber-200/80 rounded-lg hover:bg-amber-100/50">
              <input
                type="checkbox"
                checked={onlyMyEnrollments}
                onChange={(e) => setOnlyMyEnrollments(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
              />
              <span>Mes sessions uniquement</span>
            </label>
          </div>
        </div>

        {/* Filtres de catégorie & Région */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap text-xs">
          <span className="text-slate-500 font-medium">Filtrer par :</span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 font-medium text-xs focus:outline-none"
          >
            <option value="TOUS">Toutes les thématiques</option>
            <option value="PEDAGOGIE_DISCIPLINAIRE">Didactique & Pédagogie</option>
            <option value="NUMERIQUE_EDUCATIF_TICE">Numérique TICE</option>
            <option value="LANGUES_NATIONALES">Langues Nationales & 2P</option>
            <option value="GESTION_ADMIN_LOLF">Gestion & LOLF</option>
            <option value="LEADERSHIP_ETABLISSEMENT">Leadership & Direction</option>
            <option value="INCLUSION_URGENCES">Urgences & PDI</option>
          </select>

          <select
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            className="border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 font-medium text-xs focus:outline-none"
          >
            <option value="TOUS">Tous les formats</option>
            <option value="PRESENTIEL_ENI">Présentiel ENI</option>
            <option value="DISTANCIEL_SIGEA">Distanciel SIGEA</option>
            <option value="HYBRIDE">Hybride</option>
            <option value="ATELIER_CAPED">Atelier CAPED</option>
          </select>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="border border-slate-200 rounded-md px-2 py-1 bg-white text-slate-700 font-medium text-xs focus:outline-none"
          >
            <option value="TOUS">Toutes les régions</option>
            <option value="Niamey">Niamey</option>
            <option value="Dosso">Dosso</option>
            <option value="Maradi">Maradi</option>
            <option value="Tahoua">Tahoua</option>
            <option value="Tillabéri">Tillabéri</option>
            <option value="Diffa">Diffa</option>
            <option value="Zinder">Zinder</option>
            <option value="Agadez">Agadez</option>
          </select>

          {(selectedCategory !== 'TOUS' || selectedFormat !== 'TOUS' || selectedRegion !== 'TOUS' || onlyMyEnrollments) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('TOUS');
                setSelectedFormat('TOUS');
                setSelectedRegion('TOUS');
                setOnlyMyEnrollments(false);
              }}
              className="text-rose-600 hover:text-rose-800 font-bold ml-auto flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Effacer filtres</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. CORPS DU CALENDRIER (GRILLE MENSUELLE OU AGENDA) */}
      {viewMode === 'CALENDAR' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Grille Mensuelle des 7 jours */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            {/* En-tête des jours de la semaine */}
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 text-center">
              {WEEKDAY_NAMES.map((name, i) => (
                <div key={i} className="py-2.5 text-[11px] font-black text-slate-600 uppercase tracking-wider">
                  {name}
                </div>
              ))}
            </div>

            {/* Cases des jours */}
            <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
              {calendarDays.map((cell, idx) => {
                const isSelected = cell.dateString === selectedDateStr;
                const hasSessions = cell.sessionsOnThisDay.length > 0;
                const isToday = cell.dateString === '2026-10-15'; // Date pivot

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedDateStr(cell.dateString)}
                    className={`min-h-[88px] p-1.5 transition-all flex flex-col justify-between cursor-pointer select-none ${
                      !cell.isCurrentMonth
                        ? 'bg-slate-50/50 text-slate-300'
                        : isSelected
                        ? 'bg-amber-50/80 ring-2 ring-amber-500 ring-inset'
                        : isToday
                        ? 'bg-emerald-50/30'
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full ${
                          isSelected
                            ? 'bg-amber-700 text-white'
                            : isToday
                            ? 'bg-emerald-700 text-white'
                            : cell.isCurrentMonth
                            ? 'text-slate-800'
                            : 'text-slate-400'
                        }`}
                      >
                        {cell.dayNumber}
                      </span>

                      {hasSessions && (
                        <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-slate-200/80 text-slate-700">
                          {cell.sessionsOnThisDay.length}
                        </span>
                      )}
                    </div>

                    {/* Aperçu des événements sur le jour */}
                    <div className="space-y-1 mt-1">
                      {cell.sessionsOnThisDay.slice(0, 2).map((sess) => {
                        const themeInfo = getCategoryTheme(sess.categorie);
                        const isEnrolled = profile?.inscriptions.some(
                          i => i.sessionId === sess.id && i.statut !== 'ANNULE'
                        );

                        return (
                          <div
                            key={sess.id}
                            title={`${sess.code} : ${sess.titre} (${sess.heuresCredit}h)`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDateStr(cell.dateString);
                              onSelectSession(sess);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border transition-transform hover:scale-102 flex items-center gap-1 ${themeInfo.bg}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${themeInfo.dot}`} />
                            <span className="truncate flex-1">{sess.code.split('-').slice(-2).join('-')}</span>
                            {isEnrolled && (
                              <Check className="w-2.5 h-2.5 text-emerald-700 shrink-0 font-bold" />
                            )}
                          </div>
                        );
                      })}

                      {cell.sessionsOnThisDay.length > 2 && (
                        <span className="text-[9px] font-bold text-slate-500 block text-right">
                          +{cell.sessionsOnThisDay.length - 2} autre(s)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Panneau Latéral : Détail de la Date Sélectionnée */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Programme du Jour Sélectionné
                </span>
                <h3 className="text-base font-black text-slate-900 mt-0.5 flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-amber-700" />
                  <span>{formatFriendlyDate(selectedDateStr)}</span>
                </h3>
                <span className="text-xs text-slate-500">
                  {sessionsOnSelectedDate.length} session(s) active(s) à cette date
                </span>
              </div>

              {sessionsOnSelectedDate.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700">Aucune session programmée</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sélectionnez une autre date sur le calendrier ou explorez le catalogue national.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {sessionsOnSelectedDate.map((session) => {
                    const themeInfo = getCategoryTheme(session.categorie);
                    const userEnrollment = profile?.inscriptions.find(
                      i => i.sessionId === session.id && i.statut !== 'ANNULE'
                    );
                    const isEnrolled = !!userEnrollment;
                    const isCertified = userEnrollment?.statut === 'CERTIFIE';

                    return (
                      <div
                        key={session.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-all space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-mono font-bold text-slate-500">{session.code}</span>
                            <h4 className="text-xs font-black text-slate-900 leading-snug">
                              {session.titre}
                            </h4>
                          </div>
                          <span className="text-xs font-black text-amber-950 shrink-0 px-2 py-0.5 rounded bg-amber-100">
                            {session.heuresCredit}h
                          </span>
                        </div>

                        <div className="space-y-1 text-[11px] text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>Période : {session.dateDebut} au {session.dateFin}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{session.lieuOuLien} ({session.region})</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <UserCheck className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">Formateur : {session.formateurNom}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectSession(session)}
                            className="text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                          >
                            <FileCheck2 className="w-3 h-3 text-slate-500" />
                            <span>Fiche complète</span>
                          </button>

                          {isCertified ? (
                            <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Attestation acquise</span>
                            </span>
                          ) : isEnrolled ? (
                            <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              ✓ Déjà inscrit
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onEnrollSession(session)}
                              className="px-2.5 py-1 text-xs font-bold text-white rounded-md cursor-pointer transition-all shadow-2xs hover:opacity-95"
                              style={{ backgroundColor: theme.colors.accentPrimary }}
                            >
                              S’inscrire
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Légende rapide des thématiques */}
            <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-500 space-y-1.5">
              <span className="font-bold text-slate-700 uppercase block tracking-wider">Légende des thématiques DFPC :</span>
              <div className="grid grid-cols-2 gap-1.5">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-600" /> Didactique fondamentale</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-600" /> Numérique TICE</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-600" /> Langues 2P</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-600" /> LOLF & Gestion</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VUE AGENDA / LISTE CHRONOLOGIQUE DES SESSIONS */
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs divide-y divide-slate-100">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-black text-slate-800 uppercase tracking-wider">
              Agenda Chronologique des Sessions ({filteredSessions.length} programmées)
            </span>
            <span className="text-slate-500">Classées par date de début de stage</span>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              Aucune session ne correspond à vos filtres.
            </div>
          ) : (
            filteredSessions.map((sess) => {
              const themeInfo = getCategoryTheme(sess.categorie);
              const userEnrollment = profile?.inscriptions.find(
                i => i.sessionId === sess.id && i.statut !== 'ANNULE'
              );
              const isEnrolled = !!userEnrollment;
              const isCertified = userEnrollment?.statut === 'CERTIFIE';

              return (
                <div key={sess.id} className="p-4 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Badge Date */}
                    <div className="w-16 h-16 rounded-xl bg-amber-50 border border-amber-200 flex flex-col items-center justify-center shrink-0 text-amber-950 font-bold">
                      <span className="text-[10px] uppercase font-semibold text-amber-800">
                        {sess.dateDebut.split('-')[1]}/2026
                      </span>
                      <span className="text-xl font-black leading-none">{sess.dateDebut.split('-')[2]}</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-500">{sess.code}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-semibold text-emerald-800">{themeInfo.label}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-600">Région : <strong>{sess.region}</strong></span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs font-bold text-slate-700">{sess.heuresCredit}h de formation</span>
                      </div>

                      <h4 className="text-sm font-black text-slate-900">
                        {sess.titre}
                      </h4>

                      <p className="text-xs text-slate-600">
                        Lieu d'accueil : <strong>{sess.lieuOuLien}</strong> · Formateur : {sess.formateurNom}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectSession(sess)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      Détails
                    </button>

                    {isCertified ? (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Certifié DFPC</span>
                      </span>
                    ) : isEnrolled ? (
                      <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200">
                        ✓ Déjà inscrit
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEnrollSession(sess)}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white transition-all shadow-xs cursor-pointer hover:opacity-95"
                        style={{ backgroundColor: theme.colors.accentPrimary }}
                      >
                        S’inscrire
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
