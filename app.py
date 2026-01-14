import SysEnv

log = SysEnv.log


def start():

    from dialogs import select_files
    select_files.show()

    pass


if __name__ == '__main__':
    # print("\n")

    start()

    ...
