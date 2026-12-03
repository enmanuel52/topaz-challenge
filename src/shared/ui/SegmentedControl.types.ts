export type SegmentedControlProps<T extends string> = {
  /** Read by screen readers as the name of the group. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};
