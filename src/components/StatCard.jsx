import { motion } from 'framer-motion';

function StatCard({ icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className="flex items-center gap-2 p-2 rounded-lg bg-card/50 border border-primary/20 hover:border-primary/40 transition-all"
    >
      {icon}
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="font-semibold text-sm">{value}</span>
      </div>
    </motion.div>
  );
}

export default StatCard;

