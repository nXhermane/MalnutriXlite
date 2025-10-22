export const getGreetingWithName = (name: string): string => {
    const hour = new Date().getHours();
    let greeting: string;
  
  if (hour >= 3 && hour < 6) {
    // Très tôt le matin (minuit à 6h)
    greeting = "Bonjour";
  } else if (hour >= 6 && hour < 12) {
    // Journée normale (6h à 18h)
    greeting = "Bonjour";
  } else {
    // Soirée (18h à minuit)
    greeting = "Bonsoir";
  }
    return `${greeting} ${name ?? "User"}`;
  };