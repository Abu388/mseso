export const getAssistantResponse = async (question: string): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  
  const lower = question.toLowerCase();
  if (lower.includes('what does mseso do')) {
    return 'Mseso is an operational safety and access platform designed for humanitarian teams to coordinate safe routes, broadcast alerts, and monitor field personnel in real time.';
  }
  if (lower.includes('safe routes')) {
    return 'Safe routes integrate real-time risk feeds, checkpoint status, and geo-fence alerts to guide field staff safely through active conflict or weather-affected zones.';
  }
  if (lower.includes('demo')) {
    return "You can request a tailored 30-minute walkthrough by visiting our 'Request Demo' page or leaving your details right here!";
  }
  return "Thanks for asking! Mseso unifies alerting, route management, and staff safety into a single dashboard. How can I assist you further?";
};
