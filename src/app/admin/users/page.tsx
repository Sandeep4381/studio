// src/app/admin/users/page.tsx
'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons';

export default function UserManagementPage() {
    const router = useRouter();

    return (
        <div className="flex flex-col min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={() => router.push('/')} className="h-8 w-8">
                        <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <Logo className="w-8 h-8" />
                    <h1 className="text-xl font-bold tracking-tighter">vTech Proposal Agent</h1>
                </div>
            </header>
            <main className="flex-1 w-full max-w-4xl mx-auto p-4 md:p-8">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Users className="w-8 h-8 text-primary" />
                                <div>
                                    <CardTitle className="text-2xl">User Management</CardTitle>
                                    <CardDescription>Invite, remove, and manage roles for your team members.</CardDescription>
                                </div>
                            </div>
                            <Button>
                                <UserPlus className="w-4 h-4 mr-2" />
                                Add User
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-center text-muted-foreground py-12 border-2 border-dashed rounded-lg">
                            <p>User management features are coming soon.</p>
                            <p className="text-sm">You'll be able to assign roles like Admin, Fed Lead, and SLED Lead.</p>
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
