"""
Shared test fixtures for AEGIS-FORECAST.
"""

from __future__ import annotations

import pandas as pd
import pytest


@pytest.fixture
def synthetic_ctu13_df() -> pd.DataFrame:
    """Minimal synthetic DataFrame mimicking CTU-13 binetflow format."""
    return pd.DataFrame({
        "StartTime": [
            "2011/08/10 09:46:53.047277",
            "2011/08/10 09:46:54.000000",
            "2011/08/10 09:46:55.123456",
            "2011/08/10 09:47:00.000000",
            "2011/08/10 09:47:01.500000",
        ],
        "Dur": [0.5, 1.2, 0.0, 3.4, 0.1],
        "Proto": ["tcp", "udp", "tcp", "tcp", "icmp"],
        "SrcAddr": [
            "147.32.84.165", "147.32.84.165", "10.0.0.1",
            "147.32.84.165", "192.168.1.1",
        ],
        "Sport": [1234, 5678, 80, 4444, 0],
        "Dir": ["->", "->", "<->", "->", "->"],
        "DstAddr": [
            "78.40.125.4", "10.0.0.2", "147.32.84.165",
            "209.85.229.99", "192.168.1.255",
        ],
        "Dport": [80, 53, 1234, 6667, 0],
        "State": ["CON", "CON", "INT", "CON", "INT"],
        "sTos": [0, 0, 0, 0, 0],
        "dTos": [0, 0, 0, 0, 0],
        "TotPkts": [10, 3, 1, 200, 1],
        "TotBytes": [5000, 300, 64, 150000, 64],
        "SrcBytes": [2500, 200, 64, 140000, 64],
        "Label": [
            "flow=From-Botnet",
            "flow=From-Normal",
            "flow=Background",
            "flow=From-Botnet",
            "flow=From-Normal",
        ],
    })


@pytest.fixture
def synthetic_unsw_df() -> pd.DataFrame:
    """Minimal synthetic DataFrame mimicking UNSW-NB15 format."""
    return pd.DataFrame({
        "srcip": ["149.171.126.0", "149.171.126.1", "10.0.0.5"],
        "sport": [1025, 80, 443],
        "dstip": ["59.166.0.0", "149.171.126.5", "10.0.0.10"],
        "dsport": [80, 1025, 443],
        "proto": ["tcp", "tcp", "udp"],
        "dur": [0.12, 2.5, 0.0],
        "spkts": [10, 50, 1],
        "dpkts": [8, 40, 0],
        "sbytes": [1200, 60000, 64],
        "dbytes": [800, 40000, 0],
        "state": ["FIN", "CON", "INT"],
        "stime": [1422222222.0, 1422222223.0, 1422222224.0],
        "ltime": [1422222222.12, 1422222225.5, 1422222224.0],
        "attack_cat": ["Normal", "Exploits", "Reconnaissance"],
        "label": [0, 1, 1],
    })


@pytest.fixture
def synthetic_normalized_df() -> pd.DataFrame:
    """A pre-normalised DataFrame in canonical schema for validation tests."""
    return pd.DataFrame({
        "timestamp": pd.to_datetime([
            "2023-01-01 10:00:00",
            "2023-01-01 10:00:01",
            "2023-01-01 10:00:02",
            "2023-01-01 10:00:03",
        ]),
        "src_ip": ["10.0.0.1", "10.0.0.1", "invalid_ip", "10.0.0.2"],
        "dst_ip": ["10.0.0.2", "10.0.0.3", "10.0.0.4", "10.0.0.3"],
        "src_port": [1234, 1235, 1236, 1237],
        "dst_port": [80, 443, 22, 80],
        "protocol": ["tcp", "tcp", "tcp", "udp"],
        "duration": [0.5, 1.0, -0.1, 0.3],  # one negative
        "packets": [10, 20, 5, 8],
        "bytes": [5000, 10000, 2000, 3000],
        "flow_rate": [None, None, None, None],
        "packet_rate": [None, None, None, None],
        "connection_state": ["CON", "FIN", "RST", "CON"],
        "label": ["Normal", "Attack", "Attack", "Normal"],
        "scenario": ["test", "test", "test", "test"],
        "attack_category": ["Normal", "Exploits", "DoS", "Normal"],
        "attack_stage": [None, None, None, None],
    })
