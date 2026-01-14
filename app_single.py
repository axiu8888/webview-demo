from pylib import mutex_lock

if __name__ == '__main__':

    import SysEnv

    def run():
        import app
        app.start()
    mutex_lock.lock(SysEnv.appName, target=run)

    pass
