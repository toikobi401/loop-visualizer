import { motion, AnimatePresence } from "framer-motion";

// Hiển thị mảng dưới dạng các ô, kèm một con trỏ (mũi tên) trượt mượt tới phần tử
// mà biến đếm đang chỉ. Phần tử đã xử lý xong được tô màu, phần tử đang xét nảy nhẹ.
export default function ArrayView({ name, values, pointerIndex, highlightIndices }) {
  if (!values || values.length === 0) return null;
  const highlight = new Set(highlightIndices || []);

  return (
    <div className="panel array-panel">
      <div className="panel-title">
        Mảng <span className="mono">{name || "arr"}</span>
      </div>
      <div className="array-cells">
        {values.map((val, i) => {
          const isActive = i === pointerIndex;
          const isDone = highlight.has(i);
          return (
            <div className="array-cell-wrap" key={i}>
              <motion.div
                className={
                  "array-cell" +
                  (isActive ? " active" : "") +
                  (isDone ? " done" : "")
                }
                animate={{
                  scale: isActive ? 1.18 : 1,
                  y: isActive ? -6 : 0,
                }}
                transition={{ type: "spring", stiffness: 320, damping: 18 }}
              >
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={val}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="mono"
                  >
                    {val}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
              <div className="array-index mono">{i}</div>
              {isActive && (
                <motion.div
                  className="array-pointer"
                  layoutId="array-pointer"
                  transition={{ type: "spring", stiffness: 300, damping: 22 }}
                >
                  ▲
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
