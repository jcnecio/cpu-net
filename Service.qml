import QtQuick
import Quickshell.Io
import "Model.js" as Model

// One per enabled plugin, shared by all monitor widgets. Wait for the
// inline settings from the first widget before starting either process.
Item {
  id: root

  property var settings: null
  property var sysData: null
  property var netData: null

  // Resolve the bundled scripts from this plugin's own directory.
  readonly property string sysScript: Qt.resolvedUrl("system_info.py").toString().replace(/^file:\/\//, "")
  readonly property string netScript: Qt.resolvedUrl("net_speed.sh").toString().replace(/^file:\/\//, "")

  function refresh() {
    if (!root.settings) return
    if (!sysProc.running) sysProc.running = true
    if (!netProc.running) netProc.running = true
  }

  Timer {
    interval: Math.max(1000, Number(root.settings?.interval) || 2500)
    running: root.settings !== null
    repeat: true
    triggeredOnStart: true
    onTriggered: root.refresh()
  }

  Process {
    id: sysProc
    command: ["python3", root.sysScript]
    stdout: StdioCollector {
      waitForEnd: true
      onStreamFinished: root.sysData = Model.parseJson(text)
    }
  }

  Process {
    id: netProc
    command: ["bash", root.netScript]
    stdout: StdioCollector {
      waitForEnd: true
      onStreamFinished: root.netData = Model.parseJson(text)
    }
  }
}
