export function localizeStatus(value: string): string {
  const labels: Record<string, string> = {
    Active: $localize`Active`,
    'Under Review': $localize`Under Review`,
    Inactive: $localize`Inactive`,
    Pending: $localize`Pending`,
    Expired: $localize`Expired`,
    New: $localize`New`,
    'Pending Review': $localize`Pending Review`,
    Completed: $localize`Completed`,
    'In Progress': $localize`In Progress`,
  };
  return labels[value] ?? value;
}

export function localizeLineOfBusiness(value: string): string {
  const labels: Record<string, string> = {
    Property: $localize`Property`,
    Casualty: $localize`Casualty`,
    'Workers Comp': $localize`Workers Comp`,
    Cyber: $localize`Cyber`,
    'Marine Cargo': $localize`Marine Cargo`,
    'General Liability': $localize`General Liability`,
    Umbrella: $localize`Umbrella`,
  };
  return labels[value] ?? value;
}

export function localizeSegment(value: string): string {
  const labels: Record<string, string> = {
    'Mid-Market': $localize`Mid-Market`,
    Enterprise: $localize`Enterprise`,
    'Small Business': $localize`Small Business`,
  };
  return labels[value] ?? value;
}

export function localizeAppetite(value: string): string {
  const labels: Record<string, string> = {
    High: $localize`High`,
    Medium: $localize`Medium`,
    Low: $localize`Low`,
  };
  return labels[value] ?? value;
}

export function localizeCompliance(value: string): string {
  return value === 'Compliant' ? $localize`Compliant` : localizeStatus(value);
}

export function localizeWinnability(value: number): string {
  return value >= 80 ? $localize`Very Strong` : value >= 65 ? $localize`Strong` : $localize`Medium`;
}
