export interface RoutingConfig {
  allowThroughDoors: boolean;
  allowThroughWindows: boolean;
  allowThroughServicePoints: boolean;
}

export const DEFAULT_ROUTING_CONFIG: RoutingConfig = {
  allowThroughDoors: false,
  allowThroughWindows: false,
  allowThroughServicePoints: true,
}; 