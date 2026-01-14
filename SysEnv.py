import json
import os

import requests
from pylib import logger, utils, IO

log = logger.get_logger()

baseDir = f"{os.getcwd()}"

#  实例化configParser对象
cfg = utils.load_config(f'./conf.ini', dev=True)

logLevel = utils.get_option(cfg, section="global", option="logLevel")
appName = utils.get_option(cfg, section="global", option="appName")
homeUrl = utils.get_option(cfg, section="global", option="homeUrl")
baseUrl = utils.get_option(cfg, section="server", option="baseUrl")
username = utils.get_option(cfg, section="server", option="username")
password = utils.get_option(cfg, section="server", option="password")

log.setLevel(logLevel.upper())

newline = utils.itr_symbol(count=100)
log.info(f"{newline}"
         f"logLevel: {logLevel}"
         f"\nhomeUrl: {homeUrl}"
         f"\nbaseUrl: {baseUrl}"
         f"\nusername: {username}"
         f"\npassword: {password}"
         f"{newline}"
         )


token: str = ''
refreshToken: str = ''

def get_http_result(response: requests.Response):
    if response.ok:
        data = response.json()
        if int(data['code'] / 200) == 1: return data['result']
        raise Exception(f"{response.url}, throw ->: {data['message']}")
    raise response.raise_for_status()


def login():
    global token, refreshToken
    # {'Content-Type': 'application/json', 'Authorization': f'Bearer {mqttConf["token"]}'}
    result = get_http_result(requests.post(f'{baseUrl}/sys/login', headers={'Content-Type': 'application/json'},
                                           data=json.dumps({'username': username, 'password': password})))
    # log.info(f"\n{JsonEncoder.dumps(result)}")
    token = result['token']
    refreshToken = result['refreshToken']
    ...
