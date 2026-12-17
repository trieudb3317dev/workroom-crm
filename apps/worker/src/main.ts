console.log(JSON.stringify({
  timestamp: new Date().toISOString(),
  level: 'info',
  service: 'workroom-worker',
  message: 'Worker foundation started. Queue processors will be added in the automation and AI phases.'
}));

process.on('SIGINT', () => {
  process.exit(0);
});
