const icons = {
  reset: "M4 10a8 8 0 1 1 1 7 M4 4v6h6",
  cube: "M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10",
  focus: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6 M7 12h10M7 9v6m10-6v6",
  ruler: "M2 16 16 2l6 6L8 22z M6 12l3 3m0-6 2 2m1-5 3 3",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  case: "M5 2h14v20H5zM5 16h14M9 19h1M9 6h6",
  fan: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 12Q4 2 14 5L12 12Q22 4 19 14L12 12Q20 22 10 19L12 12Q2 20 5 10Z",
  ram: "M2 6h20v11H2zM5 10v3m4-3v3m5-3v3m4-3v3M5 17v2m4-2v2m5-2v2m4-2v2",
  good: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7",
  bad: "M12 2 1 21h22zM12 9v5m0 3v.2",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  orbit: "M8 18C-7 16 5 5 17 8s4 10-4 10l3-3m-3 3 3 3M12 3v10",
  arrow: "M6 18 18 6M7 6h11v11",
  down: "M6 9l6 6 6-6",
};
export function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
