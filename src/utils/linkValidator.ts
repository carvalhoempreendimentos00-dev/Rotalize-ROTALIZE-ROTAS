// Additional utility functions for link validation and testing
export const testGoogleMapsLinks = [
  'https://maps.google.com/maps?q=-23.550520,-46.633309',
  'https://www.google.com/maps/@-23.5505,-46.6333,15z',
  'https://maps.app.goo.gl/abc123',
  'https://www.google.com/maps/place/Rua+Augusta,+123+-+Bela+Vista,+São+Paulo+-+SP/@-23.5505,-46.6333,17z',
  'https://www.google.com/maps/dir//Rua+Augusta,+123+-+Bela+Vista,+São+Paulo+-+SP/@-23.5505,-46.6333'
];

export const isValidMapboxCoordinate = (coord: number): boolean => {
  return !isNaN(coord) && isFinite(coord);
};

export const formatCoordinates = (coords: [number, number]): string => {
  return `${coords[1].toFixed(6)}, ${coords[0].toFixed(6)}`;
};