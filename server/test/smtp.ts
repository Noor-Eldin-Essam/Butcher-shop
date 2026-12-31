import { once } from 'node:events'
import { createServer } from 'node:net'
import type { AddressInfo } from 'node:net'
import { after } from 'node:test'

/** A mail service that accepts everything and keeps it here, on a free port until the test file ends. */
export async function startMailServer() {
  const mails: { to: string; content: string }[] = []
  const server = createServer((socket) => {
    let [to, content, isContent, rest] = ['', '', false, '']
    const answer = (line: string) => {
      if (isContent) {
        if (line !== '.') return void (content += `${line}\n`)
        mails.push({ to, content })
        ;[content, isContent] = ['', false]
        return socket.write('250 Kept\r\n')
      }
      const command = line.slice(0, 4).toUpperCase()
      if (command === 'RCPT') to = /<(.*)>/.exec(line)?.[1] ?? ''
      isContent = command === 'DATA'
      if (command === 'QUIT') return socket.end('221 Bye\r\n')
      return socket.write(isContent ? '354 Go on\r\n' : '250 Fine\r\n')
    }
    socket.on('error', () => socket.destroy())
    socket.on('data', (chunk) => {
      const lines = (rest + chunk.toString()).split('\r\n')
      rest = lines.pop() ?? ''
      lines.forEach(answer)
    })
    socket.write('220 Test\r\n')
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  after(() => server.close())
  return { mails, port: (server.address() as AddressInfo).port }
}
