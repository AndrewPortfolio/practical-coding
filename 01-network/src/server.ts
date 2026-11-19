import { createServer } from 'node:net';

const PORT = 8080;
const HOST = '127.0.0.1';

type HTTPRequest = {
    method: string,
    target: string,
    version: string,
    headers: string,
}

// figures out what the buffer says
function parseReq (s: string): HTTPRequest {
    console.log(`BEFORE SPLIT: ${s}`)
    const noGaps = s.split('\r\n');
    console.log(`WHAT NO GAP IS: ${noGaps}`)
    const reqs = noGaps[0];
    console.log(`WHAT reqs IS: ${reqs}`)
    const [method, target, version] = reqs.split(' ');
    let headers = "";
    
    return {method: method, target: target, version: version, headers: headers}
}

// One run per TCP connection `socket` is the connection
const server = createServer((socket) => {
    let buffer = "";
    console.log('YOOOO Connection Established');
    //Runs every time a byte arrive on this connection
    socket.on('data', (chunks) => {
        // adds all chunks to buffer
        buffer += Buffer.from(chunks.toString());
        
        // once all chunks have been added
        if (buffer.toString().includes('\r\n\r\n')) {
            // shows the raw request
            console.log(JSON.stringify(buffer.toString()));   

            //parses buffer to figure out what reqs  says
            console.log(parseReq(buffer.toString()));

            const headers = [
                'HTTP/1.1 200 OK',                              // status line
                'Content-Type: text/plain charset = utf-8',     //headers
                `Content-Length: ${buffer.length}`              // 5 bytes in body
            ].join('\r\n');
            
            //End header with a new line
            socket.write(headers + '\r\n\r\n');
            socket.write(buffer);
            buffer = "";
        }
    });
});

server.on('error', (err: unknown) => {
    throw err;
}); 

server.listen(PORT, HOST, () => {
    console.log('Connection at', server.address());
});
