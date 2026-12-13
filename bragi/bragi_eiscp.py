#!/usr/bin/env python3
"""Bragi eISCP helper - sends ISCP commands to Onkyo / Integra / Pioneer receivers.

Used by the Bragi Receiver Card through a Home Assistant shell_command:

    python3 /config/bragi/bragi_eiscp.py <host[:port]> <CMD>[,<CMD>...]

Examples:
    python3 bragi_eiscp.py 192.168.1.50 TFRQSTN,DIMQSTN
    python3 bragi_eiscp.py 192.168.1.50 SLP1E

Prints a JSON object with the latest reply per command group, e.g.
    {"TFR": "B+2T00", "DIM": "00"}

MIT (c) muhkuh666
"""
import fcntl
import json
import re
import socket
import struct
import sys
import time

PORT = 60128
VALID = re.compile(r"^[A-Z0-9]{3}[A-Za-z0-9+\-./]{0,40}$")


def packet(cmd: str, unit: str = "1") -> bytes:
    data = f"!{unit}{cmd}\r".encode("ascii")
    return b"ISCP" + struct.pack(">IIB3x", 16, len(data), 1) + data


def parse(buf: bytes):
    """Split a byte buffer into ISCP messages. Returns (messages, rest)."""
    out = []
    while len(buf) >= 16:
        if buf[:4] != b"ISCP":
            i = buf.find(b"ISCP", 1)
            if i < 0:
                return out, b""
            buf = buf[i:]
            continue
        hsize, dsize = struct.unpack(">II", buf[4:12])
        if len(buf) < hsize + dsize:
            break
        payload = buf[hsize:hsize + dsize]
        buf = buf[hsize + dsize:]
        msg = payload.decode("utf-8", "replace").rstrip("\x1a\r\n\x00")
        if msg.startswith("!") and len(msg) >= 5:
            out.append(msg[2:])
    return out, buf


def main() -> int:
    if len(sys.argv) < 3:
        print(json.dumps({"error": "usage: bragi_eiscp.py host[:port] CMD[,CMD...]"}))
        return 2
    host, port = sys.argv[1], PORT
    if host.count(":") == 1:
        host, p = host.split(":")
        port = int(p)
    cmds = [c.strip() for a in sys.argv[2:] for c in a.split(",") if c.strip()]
    bad = [c for c in cmds if not VALID.match(c)]
    if bad:
        print(json.dumps({"error": "invalid command", "commands": bad}))
        return 2

    result = {}
    # only one helper talks to the receiver at a time (several cards/browsers may poll at once)
    lock = open("/tmp/bragi_eiscp.lock", "w")
    try:
        deadline_lock = time.time() + 20
        while True:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError:
                if time.time() > deadline_lock:
                    break
                time.sleep(0.1)
    except Exception:
        pass

    sock, last = None, None
    for attempt in range(3):  # receiver may be waking up or busy with another client
        try:
            sock = socket.create_connection((host, port), timeout=5)
            break
        except OSError as err:
            last = err
            time.sleep(0.8)
    if sock is None:
        print(json.dumps({"error": f"connect failed ({host}:{port}): {last}"}))
        return 1

    buf = b""
    with sock:
        sock.settimeout(0.05)

        def pump(timeout=0.5):
            """Read and parse replies for up to timeout seconds."""
            nonlocal buf
            end = time.time() + timeout
            while time.time() < end:
                try:
                    chunk = sock.recv(8192)
                except socket.timeout:
                    continue
                if not chunk:
                    return False
                buf += chunk
                msgs, buf = parse(buf)
                for m in msgs:
                    result[m[:3]] = m[3:]
            return True

        # one command after another - receivers drop commands that arrive too fast
        for cmd in cmds:
            key = cmd[:3]
            result.pop(key, None)
            sock.sendall(packet(cmd))
            end = time.time() + (0.6 if cmd.endswith("QSTN") else 0.4)
            while time.time() < end and key not in result:
                if not pump(timeout=0.05):
                    break
        pump(timeout=0.15)  # collect late replies

    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
