export default function SchemeCard({ scheme, onApply }) {
  const {
    id,
    title,
    description,
    benefit_amount,
    category,
    official_link,
    target_state,
  } = scheme;

  return (
    <div className="rounded-xl border border-gray-200 p-5 flex flex-col hover:shadow-md transition-all bg-white">
      <h3 className="font-bold text-gray-900 text-sm mb-2 leading-snug">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed flex-1 mb-4">{description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500 mb-4 bg-gray-50 rounded-lg px-3 py-2 gap-3">
        <span><strong className="text-gray-700">Benefit:</strong> {benefit_amount}</span>
        <span><strong className="text-gray-700">Category:</strong> {category}</span>
      </div>
      {target_state ? (
        <p className="text-xs text-gray-500 mb-4">
          <strong className="text-gray-700">State:</strong> {target_state}
        </p>
      ) : null}
      {official_link ? (
        <a
          href={official_link}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold text-blue-700 hover:underline mb-4 break-all"
        >
          {official_link}
        </a>
      ) : null}
      <button
        onClick={() => onApply(id)}
        className="w-full py-2.5 rounded-lg text-sm font-bold text-white hover:opacity-90 transition-all"
        style={{ backgroundColor: "#002d72" }}
      >
        Apply Now
      </button>
    </div>
  );
}
