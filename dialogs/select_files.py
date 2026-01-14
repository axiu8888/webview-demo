import sys
import threading
from pathlib import Path

import webview
from pylib import IO

import SysEnv
from . import qtlib

log = SysEnv.log

class FileUploadApp:
    def __init__(self):
        # 获取当前文件所在目录

        width = 900
        height = 700
        center = qtlib.center_point(width, height)
        # 创建窗口
        self.window = webview.create_window(
            title=SysEnv.appName,
            #url=f"file://{SysEnv.baseDir}/dialogs/assets/html/select_files.html",
            url=SysEnv.homeUrl,
            width=width,
            height=height,
            x=center.x,
            y=center.y,
            resizable=True,
            easy_drag=True,
            confirm_close=True,
        )

        # 设置窗口样式
        webview.settings['ALLOW_DOWNLOADS'] = True
        # webview.settings['ALLOW_FILE_DROP'] = True


    def run(self):
        """启动应用程序"""
        icon_path = IO.filepath(f"{SysEnv.baseDir}/assets/icon/logo.png")
        log.info(f"icon path: {icon_path}")
        webview.start(icon=icon_path)

    def show_window(self):
        """显示窗口（用于多线程）"""
        webview.start()


def show():
    # 检查是否已有实例运行
    try:
        # 创建应用实例
        app = FileUploadApp()
        # 运行应用
        app.run()

    except Exception as e:
        log.warning(f"启动应用时出错: {e}")
        import traceback
        traceback.print_exc()

