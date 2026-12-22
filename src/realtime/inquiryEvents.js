const clients = new Set();

export function publishInquiry(inquiry) {
  const payload = `event: inquiry\ndata: ${JSON.stringify(inquiry)}\n\n`;
  for (const client of clients) client.write(payload);
}

export function subscribeToInquiries(_req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.write('retry: 3000\n\n');
  clients.add(res);

  const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 20000);
  res.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
}
