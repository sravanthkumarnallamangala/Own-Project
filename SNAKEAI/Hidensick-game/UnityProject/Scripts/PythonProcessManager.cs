using UnityEngine;
using System.Diagnostics;

public class PythonProcessManager : MonoBehaviour
{
    Process pythonProcess;

    void Start()
    {
        StartPython();
    }

    void StartPython()
    {
        ProcessStartInfo start = new ProcessStartInfo();

        start.FileName = "python";
        start.Arguments = "hand_tracking.py";
        start.WorkingDirectory = @"C:\Users\Welcome\Desktop\SNAKEAI\Hidensick-game\Python";

        start.CreateNoWindow = true;
        start.UseShellExecute = false;

        pythonProcess = Process.Start(start);
    }

    void OnApplicationQuit()
    {
        if (pythonProcess != null && !pythonProcess.HasExited)
        {
            pythonProcess.Kill();
        }
    }
}