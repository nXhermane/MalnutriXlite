import { AnthroSystemCodes } from "@/core/constants";

/**
 * Classe utilitaire pour formatter les dates de manière lisible
 * dans une application de santé pédiatrique (français)
 */
export class HumanDateFormatter {
  /**
   * Parse une chaîne de date dans différents formats
   * Formats supportés: YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY, ISO 8601
   */
  private static parseDate(dateStr: string): Date {
    if (!dateStr || typeof dateStr !== 'string') {
      throw new Error('Date invalide : chaîne vide ou non valide');
    }

    const trimmed = dateStr.trim();

    // Format ISO 8601 (avec ou sans heure)
    if (trimmed.match(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2})?/)) {
      const date = new Date(trimmed);
      if (isNaN(date.getTime())) {
        throw new Error(`Date invalide : ${dateStr}`);
      }
      return date;
    }

    // Format DD/MM/YYYY ou DD/MM/YYYY HH:MM
    const ddmmMatch = trimmed.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})(\s+(\d{1,2}):(\d{2}))?/
    );
    if (ddmmMatch) {
      const day = parseInt(ddmmMatch[1], 10);
      const month = parseInt(ddmmMatch[2], 10);
      const year = parseInt(ddmmMatch[3], 10);
      const hour = ddmmMatch[5] ? parseInt(ddmmMatch[5], 10) : 0;
      const minute = ddmmMatch[6] ? parseInt(ddmmMatch[6], 10) : 0;

      const date = new Date(year, month - 1, day, hour, minute);
      if (
        isNaN(date.getTime()) ||
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        throw new Error(`Date invalide : ${dateStr}`);
      }
      return date;
    }

    // Format MM/DD/YYYY ou MM/DD/YYYY HH:MM
    const mmddMatch = trimmed.match(
      /^(\d{1,2})\/(\d{1,2})\/(\d{4})(\s+(\d{1,2}):(\d{2}))?/
    );
    if (mmddMatch) {
      const month = parseInt(mmddMatch[1], 10);
      const day = parseInt(mmddMatch[2], 10);
      const year = parseInt(mmddMatch[3], 10);
      const hour = mmddMatch[5] ? parseInt(mmddMatch[5], 10) : 0;
      const minute = mmddMatch[6] ? parseInt(mmddMatch[6], 10) : 0;

      // Vérification basique pour distinguer MM/DD de DD/MM
      // Si le premier nombre > 12, c'est probablement DD/MM
      if (month > 12 && day <= 12) {
        const date = new Date(year, day - 1, month, hour, minute);
        if (isNaN(date.getTime())) {
          throw new Error(`Date invalide : ${dateStr}`);
        }
        return date;
      }

      const date = new Date(year, month - 1, day, hour, minute);
      if (
        isNaN(date.getTime()) ||
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        throw new Error(`Date invalide : ${dateStr}`);
      }
      return date;
    }

    throw new Error(`Format de date non supporté : ${dateStr}`);
  }

  /**
   * Calcule l'âge pédiatrique approprié selon les conventions médicales
   */
  static toAge(birthDateString: string): string {
    try {
      const birthDate = this.parseDate(birthDateString);
      const now = new Date();

      if (birthDate > now) {
        throw new Error('La date de naissance ne peut pas être dans le futur');
      }

      const diffMs = now.getTime() - birthDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      // < 1 mois : en jours
      if (diffDays < 30) {
        return diffDays === 0
          ? "aujourd'hui"
          : diffDays === 1
            ? '1 jour'
            : `${diffDays} jours`;
      }

      // < 2 mois : en semaines
      if (diffDays < 60) {
        const weeks = Math.floor(diffDays / 7);
        return weeks === 1 ? '1 semaine' : `${weeks} semaines`;
      }

      // < 5 ans : en mois
      const diffMonths = this.getMonthsDifference(birthDate, now);
      if (diffMonths < 60) {
        return diffMonths === 1 ? '1 mois' : `${diffMonths} mois`;
      }

      // ≥ 5 ans : en années
      const years = Math.floor(diffMonths / 12);
      return years === 1 ? '1 an' : `${years} ans`;
    } catch (error: unknown) {
      throw new Error(`Erreur lors du calcul de l'âge : ${error}`);
    }
  }

  /**
   * Calcule la différence en mois entre deux dates
   */
  private static getMonthsDifference(startDate: Date, endDate: Date): number {
    const startYear = startDate.getFullYear();
    const startMonth = startDate.getMonth();
    const endYear = endDate.getFullYear();
    const endMonth = endDate.getMonth();

    let months = (endYear - startYear) * 12 + (endMonth - startMonth);

    // Ajustement si le jour du mois de fin est antérieur au jour de début
    if (endDate.getDate() < startDate.getDate()) {
      months--;
    }

    return Math.max(0, months);
  }

  /**
   * Formate une date en format relatif (aujourd'hui, demain, dans X jours, etc.)
   */
  static toRelativeDate(
    targetDateString: string,
    withTime: boolean = true
  ): string {
    try {
      const targetDate = this.parseDate(targetDateString);
      const now = new Date();

      // Normaliser les dates pour la comparaison (sans heure)
      const targetDay = new Date(
        targetDate.getFullYear(),
        targetDate.getMonth(),
        targetDate.getDate()
      );
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const diffMs = targetDay.getTime() - today.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      const timeStr = withTime ? this.formatTime(targetDate) : '';
      const diffMis = diffMs / (1000 * 60);
      const diffHs = diffMis / 60;
      // Aujourd'hui
      if (diffDays === 0) {
        return `Il y a ${diffHs < 1 ? `${diffMis}min` : `${diffHs}h`}`;
      }

      // Demain
      if (diffDays === 1) {
        return withTime && timeStr ? `Demain à ${timeStr}` : 'Demain';
      }

      // Hier
      if (diffDays === -1) {
        return withTime && timeStr ? `Hier à ${timeStr}` : 'Hier';
      }

      // Cette semaine (2-6 jours)
      if (diffDays > 1 && diffDays <= 6) {
        return `Dans ${diffDays} jours`;
      }

      if (diffDays < -1 && diffDays >= -6) {
        return `Il y a ${Math.abs(diffDays)} jours`;
      }

      // Semaines
      if (diffDays === 7) {
        return 'Dans 1 semaine';
      }

      if (diffDays === -7) {
        return 'Il y a 1 semaine';
      }

      if (diffDays > 7 && diffDays <= 21) {
        const weeks = Math.round(diffDays / 7);
        return `Dans ${weeks} semaines`;
      }

      if (diffDays < -7 && diffDays >= -21) {
        const weeks = Math.round(Math.abs(diffDays) / 7);
        return `Il y a ${weeks} semaines`;
      }

      // Date complète pour les dates éloignées
      return this.formatLongDate(targetDate);
    } catch (error: unknown) {
      throw new Error(
        `Erreur lors du formatage de la date relative : ${error}`
      );
    }
  }

  /**
   * Formate l'heure au format français (9h, 14h30)
   */
  private static formatTime(date: Date): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();

    if (hours === 0 && minutes === 0) {
      return ''; // Pas d'heure spécifiée
    }

    if (minutes === 0) {
      return `${hours}h`;
    }

    return `${hours}h${minutes.toString().padStart(2, '0')}`;
  }

  /**
   * Formate une date complète au format français
   */
  private static formatLongDate(date: Date): string {
    const months = [
      'janvier',
      'février',
      'mars',
      'avril',
      'mai',
      'juin',
      'juillet',
      'août',
      'septembre',
      'octobre',
      'novembre',
      'décembre',
    ];

    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();

    return `le ${day}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${year}`;
  }

  /**
   * Formate l'âge en mois (sans "aujourd'hui")
   */
  static formatAgeInMonths(birthDateString: string): string {
    try {
      const birthDate = this.parseDate(birthDateString);
      const now = new Date();

      if (birthDate > now) {
        throw new Error('La date de naissance ne peut pas être dans le futur');
      }

      const months = this.getMonthsDifference(birthDate, now);
      return `${months} mois`;
    } catch (error: unknown) {
      throw new Error(`Erreur lors du formatage de l'âge en mois : ${error}`);
    }
  }

  /**
   * Formate une date de suivi en format abrégé (jour mois abrégé)
   */
  static formatFollowUpDate(dateString: string): string {
    try {
      const date = this.parseDate(dateString);
      const day = date.getDate();
      const monthIndex = date.getMonth();
      const year = date.getFullYear();
      const currentYear = new Date().getFullYear();
      const shortMonths = [
        'jan',
        'fév',
        'mar',
        'avr',
        'mai',
        'jun',
        'jul',
        'aoû',
        'sep',
        'oct',
        'nov',
        'déc',
      ];

      const shortMonth = shortMonths[monthIndex];
      return `${day} ${shortMonth}. ${year === currentYear ? '' : year.toString()}`;
    } catch (error: unknown) {
      throw new Error(
        `Erreur lors du formatage de la date de suivi : ${error}`
      );
    }
  }

  /**
   * Formate la durée depuis le début du suivi
   */
  static toFollowUpDate(sinceDateString: string): string {
    try {
      const sinceDate = this.parseDate(sinceDateString);
      const now = new Date();

      if (sinceDate > now) {
        throw new Error(
          'La date de début de suivi ne peut pas être dans le futur'
        );
      }

      // Normaliser les dates pour la comparaison (sans heure)
      const sinceDay = new Date(
        sinceDate.getFullYear(),
        sinceDate.getMonth(),
        sinceDate.getDate()
      );
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const diffMs = today.getTime() - sinceDay.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      // Aujourd'hui
      if (diffDays === 0) {
        return "Suivi depuis aujourd'hui";
      }

      // Hier
      if (diffDays === 1) {
        return 'Suivi depuis hier';
      }

      // Cette semaine (2-6 jours)
      if (diffDays >= 2 && diffDays <= 6) {
        return `Suivi depuis ${diffDays} jours`;
      }

      // La semaine dernière
      if (diffDays === 7) {
        return 'Suivi depuis la semaine dernière';
      }

      // Semaines récentes (8-21 jours)
      if (diffDays >= 8 && diffDays <= 21) {
        const weeks = Math.round(diffDays / 7);
        return `Suivi depuis ${weeks} semaines`;
      }

      // Date complète pour les suivis plus anciens
      const day = sinceDate.getDate().toString().padStart(2, '0');
      const month = (sinceDate.getMonth() + 1).toString().padStart(2, '0');
      const year = sinceDate.getFullYear();

      return `Suivi depuis le ${day}/${month}/${year}`;
    } catch (error) {
      throw new Error(
        `Erreur lors du formatage de la date de suivi : ${error}`
      );
    }
  }
}


/**
 * Formate la période entre deux dates pour l'affichage
 * @param {string} createdAt - Date de création (ISO string)
 * @param {string} updatedAt - Date de dernière mise à jour (ISO string)
 * @returns {string} Période formatée (ex: "Jan - Nov 2024", "Déc 2023 - Jan 2024", "Mars 2024")
 */
export function formatPeriod(createdAt: string , updatedAt: string) {
  const start = new Date(createdAt);
  const end = new Date(updatedAt);
  
  const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 
                      'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  
  const startMonth = monthNames[start.getMonth()];
  const endMonth = monthNames[end.getMonth()];
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();
  
  // Même mois et même année
  if (startMonth === endMonth && startYear === endYear) {
    return `${startMonth} ${startYear}`;
  }
  
  // Même année, mois différents
  if (startYear === endYear) {
    return `${startMonth} - ${endMonth} ${startYear}`;
  }
  
  // Années différentes
  return `${startMonth} ${startYear} - ${endMonth} ${endYear}`;
}

/**
 * Formate la tranche d'âge à partir des âges en jours
 * @param {number} minAgeInDays - Âge minimum en jours
 * @param {number} maxAgeInDays - Âge maximum en jours
 * @param {number} daysPerMonth - Nombre de jours dans un mois (par défaut 30.44)
 * @returns {string} Tranche d'âge formatée (ex: "2-3 ans", "6-18 mois", "0-1 an")
 */
export function formatAgeRange(minAgeInDays:number, maxAgeInDays: number, daysPerMonth = 30.44) {
  const daysPerYear = daysPerMonth * 12;
  
  // Convertir en années et mois
  const minYears = Math.floor(minAgeInDays / daysPerYear);
  const minMonths = Math.floor((minAgeInDays % daysPerYear) / daysPerMonth);
  
  const maxYears = Math.floor(maxAgeInDays / daysPerYear);
  const maxMonths = Math.floor((maxAgeInDays % daysPerYear) / daysPerMonth);
  
  // Fonction pour obtenir l'âge total en mois
  const getTotalMonths = (years:number, months: number) => years * 12 + months;
  
  const minTotalMonths = getTotalMonths(minYears, minMonths);
  const maxTotalMonths = getTotalMonths(maxYears, maxMonths);
  
  // Si moins de 24 mois (2 ans), afficher en mois
  if (maxTotalMonths < 24) {
    if (minTotalMonths === maxTotalMonths) {
      return maxTotalMonths === 1 ? '1 mois' : `${maxTotalMonths} mois`;
    }
    return `${minTotalMonths}-${maxTotalMonths} mois`;
  }
  
  // Sinon afficher en années
  if (minYears === maxYears) {
    return maxYears === 1 ? '1 an' : `${maxYears} ans`;
  }
  
  // Cas particulier: transition entre années
  if (minYears === 0 && maxYears === 1) {
    return '0-1 an';
  }
  
  return `${minYears}-${maxYears} ans`;
}

/**
 * Formate l'âge en jours avec la conversion en années et mois
 * @param {number} ageInDays - Âge en jours
 * @param {number} daysPerMonth - Nombre de jours dans un mois (par défaut 30.44)
 * @param {number} daysPerYear - Nombre de jours dans une année (par défaut 365.25)
 * @returns {string} Âge formaté (ex: "1071 jours (2 ans 11 mois)", "365 jours (1 an)", "90 jours (3 mois)")
 */
export function formatAgeWithConversion(ageInDays:number, daysPerMonth = 30.44, daysPerYear = 365.25) {
  // Arrondir ageInDays pour éviter les virgules
  const days = Math.round(ageInDays);
  
  const years = Math.floor(days / daysPerYear);
  const remainingDaysAfterYears = days - (years * daysPerYear);
  const months = Math.floor(remainingDaysAfterYears / daysPerMonth);
  
  // Construire la partie de conversion
  let conversion = '';
  
  if (years > 0 && months > 0) {
    // Ex: "2 ans 11 mois"
    const yearText = years === 1 ? 'an' : 'ans';
    conversion = `${years} ${yearText} ${months} mois`;
  } else if (years > 0 && months === 0) {
    // Ex: "1 an", "2 ans"
    const yearText = years === 1 ? 'an' : 'ans';
    conversion = `${years} ${yearText}`;
  } else if (years === 0 && months > 0) {
    // Ex: "3 mois", "11 mois"
    conversion = `${months} mois`;
  } else {
    // Moins d'un mois (très rare en suivi de croissance)
    conversion = `${days} jours`;
  }
  
  return `${days} jours (${conversion})`;
}

/**
 * Convertit un code AnthroSystemCode en nom français
 * @param {string} code - Code du système anthropométrique
 * @param {boolean} useAbbreviation - Si true, retourne une abréviation pour les mesures longues
 * @returns {string} Nom en français ou abréviation
 */
export function getAnthroCodeLabel(code:AnthroSystemCodes, useAbbreviation = false) {
  // Mappage pour les mesures anthropométriques
  const measuresMap = {
    'height': useAbbreviation ? 'Taille' : 'Taille debout',
    'length': useAbbreviation ? 'Taille' : 'Taille couchée',
    'lenhei': useAbbreviation ? 'Taille' : 'Taille',
    'weight': 'Poids',
    'bmi': 'IMC',
    'head_circumference': useAbbreviation ? 'PC' : 'Périmètre Crânien',
    'muac': useAbbreviation ? 'PB' : 'Périmètre Brachial',
    'tsf': useAbbreviation ? 'PCT' : 'Pli Cutané Tricipital',
    'ssf': useAbbreviation ? 'PCS' : 'Pli Cutané Subscapulaire',
  };
  
  // Mappage pour les indicateurs (toujours abrégés)
  const indicatorsMap = {
    'wflh': 'P/T',           // Poids pour Taille
    'wflh_unisex': 'P/Tu',
    'wfh_unisex_nchs': 'P/Tun',
    'wfa': 'P/A',            // Poids pour Âge
    'hfa': 'T/A',            // Taille pour Âge
    'bmi_for_age': 'IMC/A',  // IMC pour Âge
    'muac_for_age': 'PB/A',  // Périmètre Brachial pour Âge
    'tsf_for_age': 'PCT/A',  // Pli Cutané Tricipital pour Âge
    'ssf_for_age': 'PCS/A',  // Pli Cutané Subscapulaire pour Âge
    'hc_for_age': 'PC/A',    // Périmètre Crânien pour Âge
  };
  
  // Mappage pour les autres codes
  const othersMap = {
    'age_in_day': 'Âge (jours)',
    'age_in_month': 'Âge (mois)',
    'sex': 'Sexe',
  };
  
  // Rechercher dans l'ordre : indicateurs, mesures, autres
  if (indicatorsMap[code]) {
    return indicatorsMap[code];
  }
  
  if (measuresMap[code]) {
    return measuresMap[code];
  }
  
  if (othersMap[code]) {
    return othersMap[code];
  }
  
  // Retour par défaut si le code n'est pas trouvé
  return code;
}

/**
 * Obtient le nom complet en français (sans abréviation)
 * @param {string} code - Code du système anthropométrique
 * @returns {string} Nom complet en français
 */
export function getAnthroCodeFullName(code:AnthroSystemCodes) {
  const fullNamesMap = {
    // Mesures
    'height': 'Taille debout',
    'length': 'Taille couchée',
    'lenhei': 'Taille',
    'weight': 'Poids',
    'bmi': 'Indice de Masse Corporelle',
    'head_circumference': 'Périmètre Crânien',
    'muac': 'Périmètre Brachial',
    'tsf': 'Pli Cutané Tricipital',
    'ssf': 'Pli Cutané Subscapulaire',
    
    // Indicateurs
    'wflh': 'Poids pour Taille/Longueur',
    'wflh_unisex': 'Poids pour Taille/Longueur',
    'wfh_unisex_nchs': 'Poids pour Taille (NCHS)',
    'wfa': 'Poids pour Âge',
    'hfa': 'Taille pour Âge',
    'bmi_for_age': 'IMC pour Âge',
    'muac_for_age': 'Périmètre Brachial pour Âge',
    'tsf_for_age': 'Pli Cutané Tricipital pour Âge',
    'ssf_for_age': 'Pli Cutané Subscapulaire pour Âge',
    'hc_for_age': 'Périmètre Crânien pour Âge',
    
    // Autres
    'age_in_day': 'Âge en jours',
    'age_in_month': 'Âge en mois',
    'sex': 'Sexe',
  };
  
  return fullNamesMap[code] || code;
}