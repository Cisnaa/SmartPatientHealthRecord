using Microsoft.AspNetCore.SignalR;

namespace SmartPatientHealthRecord.Server.Hubs
{
    public class EmergencyHub : Hub
    {
        // Hub group management
        public async Task JoinDispatchGroup()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "EmergencyDispatchers");
        }

        public async Task LeaveDispatchGroup()
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, "EmergencyDispatchers");
        }

        public async Task JoinPatientGroup(int patientId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Patient_{patientId}");
        }

        public async Task LeavePatientGroup(int patientId)
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"Patient_{patientId}");
        }
    }
}
